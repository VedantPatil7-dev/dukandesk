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

    // Parse checklists and photos safely
    let parsedChecklist = {};
    let parsedPhotos: string[] = [];
    try {
      parsedChecklist = JSON.parse(job.intakeChecklist || "{}");
    } catch {}
    try {
      parsedPhotos = JSON.parse(job.intakePhotos || "[]");
    } catch {}

    return NextResponse.json({
      job: {
        ...job,
        intakeChecklist: parsedChecklist,
        intakePhotos: parsedPhotos,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// Allow customer to approve/decline estimate
export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const body = await request.json();
    const { action } = body; // "APPROVE" or "DECLINE"

    const job = await prisma.jobSheet.findUnique({
      where: { secureToken: token },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (action === "APPROVE") {
      const updated = await prisma.jobSheet.update({
        where: { id: job.id },
        data: {
          status: "APPROVED",
          estimateApprovedAt: new Date(),
        },
      });
      return NextResponse.json({ success: true, status: updated.status });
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
