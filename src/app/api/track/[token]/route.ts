import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;

    const job = await prisma.jobSheet.findUnique({
      where: { secureToken: token },
      include: {
        shop: {
          select: {
            name: true,
            phone: true,
            address: true,
            upiVpa: true,
            googleReviewUrl: true,
          },
        },
        customer: {
          select: {
            name: true,
            phone: true,
          },
        },
        items: {
          select: {
            id: true,
            description: true,
            grade: true,
            whyReplaced: true,
            sellingPrice: true,
            warrantyDays: true,
          },
        },
        invoice: {
          select: {
            invoiceNumber: true,
            invoiceType: true,
            subtotal: true,
            cgst: true,
            sgst: true,
            totalAmount: true,
            paymentMode: true,
            createdAt: true,
          },
        },
      },
    });

    if (!job) {
      return NextResponse.json({ error: "Job card not found" }, { status: 404 });
    }

    // Parse checklists, photos, and estimate options safely
    let parsedChecklist = {};
    let parsedPhotos: string[] = [];
    let parsedOptions: any[] = [];
    try {
      parsedChecklist = JSON.parse(job.intakeChecklist || "{}");
    } catch {}
    try {
      parsedPhotos = JSON.parse(job.intakePhotos || "[]");
    } catch {}
    try {
      parsedOptions = JSON.parse(job.estimateOptions || "[]");
    } catch {}

    return NextResponse.json({
      job: {
        ...job,
        intakeChecklist: parsedChecklist,
        intakePhotos: parsedPhotos,
        estimateOptions: parsedOptions,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// Allow customer to choose part option and approve estimate
export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const body = await request.json();
    const { action, optionId, optionName, price, grade, warrantyDays, description } = body;

    const job = await prisma.jobSheet.findUnique({
      where: { secureToken: token },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (action === "CHOOSE_PART_OPTION" || action === "APPROVE") {
      const selectedTitle = optionName ? `${optionName} (₹${price})` : "Customer Approved Part";

      // If an option was chosen, create/replace the job item
      if (optionName && price) {
        // Clear old draft items if any
        await prisma.jobItem.deleteMany({
          where: { jobSheetId: job.id },
        });

        await prisma.jobItem.create({
          data: {
            jobSheetId: job.id,
            description: `${optionName} - ${job.brand} ${job.model}`,
            grade: grade || "OEM_ORIGINAL",
            whyReplaced: description || "Customer selected replacement part",
            sellingPrice: Number(price),
            warrantyDays: Number(warrantyDays || 90),
          },
        });
      }

      const updated = await prisma.jobSheet.update({
        where: { id: job.id },
        data: {
          status: "APPROVED",
          selectedOptionName: selectedTitle,
          customerSelectionAlert: true, // Alerts admin & karigar in real-time!
          estimateApprovedAt: new Date(),
        },
      });

      return NextResponse.json({
        success: true,
        status: updated.status,
        selectedOptionName: updated.selectedOptionName,
      });
    } else if (action === "DECLINE") {
      const updated = await prisma.jobSheet.update({
        where: { id: job.id },
        data: {
          status: "CANCELLED",
        },
      });
      return NextResponse.json({ success: true, status: updated.status });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
