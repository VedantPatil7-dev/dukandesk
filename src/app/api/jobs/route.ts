import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { WhatsAppLinkBuilder } from "@/lib/whatsapp";

// Helper to generate a random token for tracking
function generateSecureToken(): string {
  return "dd-" + Math.random().toString(36).substring(2, 10);
}

// Helper to generate sequential job number
async function generateJobNumber(shopId: string): Promise<string> {
  const currentYear = new Date().getFullYear().toString().slice(-2);
  const count = await prisma.jobSheet.count({ where: { shopId } });
  const seq = (count + 8901).toString();
  return `#DD-${currentYear}-${seq}`;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const shopCode = searchParams.get("shopCode") || "SAI-MUM-01";
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const userRole = searchParams.get("role") || "OWNER"; // "OWNER" or "TECHNICIAN"

    const shop = await prisma.shop.findUnique({
      where: { code: shopCode },
    });

    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }

    const whereClause: any = { shopId: shop.id };
    if (status && status !== "ALL") {
      whereClause.status = status;
    }

    if (search) {
      whereClause.OR = [
        { jobNumber: { contains: search } },
        { model: { contains: search } },
        { customer: { phone: { contains: search } } },
        { customer: { name: { contains: search } } },
      ];
    }

    const jobs = await prisma.jobSheet.findMany({
      where: whereClause,
      include: {
        customer: true,
        items: true,
        invoice: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // Mask sensitive cost prices if technician
    const sanitizedJobs = jobs.map((job) => {
      if (userRole === "TECHNICIAN") {
        return {
          ...job,
          items: job.items.map((item) => ({
            ...item,
            costPrice: 0, // Shielded from karigar
          })),
        };
      }
      return job;
    });

    return NextResponse.json({ jobs: sanitizedJobs });
  } catch (err: any) {
    console.error("GET /api/jobs error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      shopCode = "SAI-MUM-01",
      customerName = "Walk-in Customer",
      customerPhone,
      deviceType = "MOBILE",
      brand,
      model,
      reportedIssue,
      isDeadOnArrival = false,
      simTrayReturned = true,
      accessoriesReturned = "",
      patternCode = "",
      pinCode = "",
      checklist = {},
      photos = [],
      isRushMode = false,
    } = body;

    if (!customerPhone) {
      return NextResponse.json(
        { error: "Customer phone number is required" },
        { status: 400 }
      );
    }

    const shop = await prisma.shop.findUnique({
      where: { code: shopCode },
    });

    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }

    // 1. Find or create Customer
    let customer = await prisma.customer.findFirst({
      where: { shopId: shop.id, phone: customerPhone },
    });

    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          shopId: shop.id,
          name: customerName,
          phone: customerPhone,
        },
      });
    } else if (customerName && customer.name === "Walk-in Customer") {
      customer = await prisma.customer.update({
        where: { id: customer.id },
        data: { name: customerName },
      });
    }

    // 2. Generate Job ID and Token
    const jobNumber = await generateJobNumber(shop.id);
    const secureToken = generateSecureToken();

    // 3. Create JobSheet
    const newJob = await prisma.jobSheet.create({
      data: {
        shopId: shop.id,
        customerId: customer.id,
        jobNumber,
        deviceType,
        brand: brand || (isRushMode ? "Quick Intake" : "Generic"),
        model: model || (isRushMode ? "Device in Queue" : "Unspecified Model"),
        reportedIssue: reportedIssue || (isRushMode ? "Rush Intake - Pending Bench Check" : "Standard Inspection"),
        isDeadOnArrival,
        simTrayReturned,
        accessoriesReturned,
        patternCode,
        pinCode,
        intakeChecklist: JSON.stringify(checklist),
        intakePhotos: JSON.stringify(photos),
        status: "INTAKE",
        secureToken,
      },
      include: {
        customer: true,
      },
    });

    // 4. Generate WhatsApp Intake link
    const origin = request.headers.get("origin") || "http://localhost:3000";
    const trackUrl = `${origin}/track/${secureToken}`;

    const waLink = WhatsAppLinkBuilder.intakeSlip(
      {
        customerPhone,
        customerName: customer.name,
        shopName: shop.name,
        deviceModel: `${newJob.brand} ${newJob.model}`.trim(),
        jobNumber: newJob.jobNumber,
        trackUrl,
      },
      isDeadOnArrival
    );

    return NextResponse.json({
      success: true,
      job: newJob,
      trackUrl,
      waLink,
    });
  } catch (err: any) {
    console.error("POST /api/jobs error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
