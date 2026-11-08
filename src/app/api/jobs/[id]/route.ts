import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { WhatsAppLinkBuilder } from "@/lib/whatsapp";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const userRole = searchParams.get("role") || "OWNER";

    const job = await prisma.jobSheet.findUnique({
      where: { id },
      include: {
        customer: true,
        shop: true,
        items: {
          include: {
            supplier: true,
            inventoryItem: true,
          },
        },
        invoice: true,
      },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (userRole === "TECHNICIAN") {
      const sanitizedItems = job.items.map((i) => ({ ...i, costPrice: 0 }));
      return NextResponse.json({ job: { ...job, items: sanitizedItems } });
    }

    return NextResponse.json({ job });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const {
      status,
      diagnosticNote,
      estimateOptions,
      dismissAlert,
      items, // array of items to add or replace
      invoiceData, // if settling: { invoiceType, paymentMode, cashPaid, upiPaid, isGst }
    } = body;

    const currentJob = await prisma.jobSheet.findUnique({
      where: { id },
      include: { customer: true, shop: true, items: true },
    });

    if (!currentJob) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    // 1. Update basic fields if provided
    const updateData: any = {};
    if (status) updateData.status = status;
    if (diagnosticNote !== undefined) updateData.diagnosticNote = diagnosticNote;
    if (estimateOptions !== undefined) {
      updateData.estimateOptions = typeof estimateOptions === "string" ? estimateOptions : JSON.stringify(estimateOptions);
    }
    if (dismissAlert) updateData.customerSelectionAlert = false;
    if (status === "APPROVED") updateData.estimateApprovedAt = new Date();
    if (status === "DELIVERED") updateData.deliveredAt = new Date();

    const updatedJob = await prisma.jobSheet.update({
      where: { id },
      data: updateData,
      include: { customer: true, shop: true, items: true },
    });

    // 2. Handle adding/updating items (parts/labor)
    if (items && Array.isArray(items)) {
      for (const item of items) {
        await prisma.jobItem.create({
          data: {
            jobSheetId: id,
            inventoryItemId: item.inventoryItemId || null,
            supplierId: item.supplierId || null,
            description: item.description,
            grade: item.grade || "OEM_ORIGINAL",
            whyReplaced: item.whyReplaced || "",
            costPrice: Number(item.costPrice || 0),
            sellingPrice: Number(item.sellingPrice || 0),
            warrantyDays: Number(item.warrantyDays || 90),
            isRmaWarranty: Boolean(item.isRmaWarranty || false),
          },
        });

        // If from inventory, decrement stock
        if (item.inventoryItemId) {
          await prisma.inventoryItem.update({
            where: { id: item.inventoryItemId },
            data: { stockQuantity: { decrement: 1 } },
          });
        }

        // If spot-sourced on supplier credit, update supplier pending balance
        if (item.supplierId && item.costPrice > 0) {
          await prisma.supplier.update({
            where: { id: item.supplierId },
            data: { pendingBalance: { increment: Number(item.costPrice) } },
          });
        }
      }
    }

    // 3. Handle Checkout & Invoice creation
    let invoice = null;
    if (invoiceData) {
      const subtotal = Number(invoiceData.subtotal || 0);
      const isGst = invoiceData.invoiceType === "GST_TAX_INVOICE";
      const cgst = isGst ? subtotal * 0.09 : 0;
      const sgst = isGst ? subtotal * 0.09 : 0;
      const totalAmount = subtotal + cgst + sgst;

      const invCount = await prisma.invoice.count({ where: { shopId: currentJob.shopId } });
      const invoiceNumber = `INV-${new Date().getFullYear()}-${(invCount + 101).toString()}`;

      invoice = await prisma.invoice.create({
        data: {
          shopId: currentJob.shopId,
          jobSheetId: id,
          invoiceNumber,
          invoiceType: invoiceData.invoiceType || "CASH_MEMO",
          subtotal,
          cgst,
          sgst,
          totalAmount,
          paymentMode: invoiceData.paymentMode || "CASH",
          cashPaid: Number(invoiceData.cashPaid || 0),
          upiPaid: Number(invoiceData.upiPaid || 0),
          upiTxnRef: invoiceData.upiTxnRef || null,
        },
      });

      // Mark job as delivered upon settlement
      await prisma.jobSheet.update({
        where: { id },
        data: { status: "DELIVERED", deliveredAt: new Date() },
      });
    }

    // Generate relevant wa.me URL
    const origin = request.headers.get("origin") || "http://localhost:3000";
    const trackUrl = `${origin}/track/${currentJob.secureToken}`;
    let waLink = "";

    const allItems = await prisma.jobItem.findMany({ where: { jobSheetId: id } });
    const totalSelling = allItems.reduce((acc, curr) => acc + curr.sellingPrice, 0);

    if (status === "READY") {
      waLink = WhatsAppLinkBuilder.readyForPickup({
        customerPhone: currentJob.customer.phone,
        customerName: currentJob.customer.name,
        shopName: currentJob.shop.name,
        deviceModel: `${currentJob.brand} ${currentJob.model}`,
        jobNumber: currentJob.jobNumber,
        trackUrl,
        billAmount: totalSelling,
      });
    } else if (status === "ESTIMATE_SENT") {
      const oemItem = allItems.find((i) => i.grade === "OEM_ORIGINAL");
      const copyItem = allItems.find((i) => i.grade === "FIRST_COPY");
      waLink = WhatsAppLinkBuilder.estimateApproval({
        customerPhone: currentJob.customer.phone,
        customerName: currentJob.customer.name,
        shopName: currentJob.shop.name,
        deviceModel: `${currentJob.brand} ${currentJob.model}`,
        jobNumber: currentJob.jobNumber,
        trackUrl,
        oemCost: oemItem?.sellingPrice || totalSelling,
        copyCost: copyItem?.sellingPrice || Math.round(totalSelling * 0.55),
      });
    }

    return NextResponse.json({
      success: true,
      job: updatedJob,
      invoice,
      trackUrl,
      waLink,
    });
  } catch (err: any) {
    console.error("PATCH /api/jobs/[id] error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
