"use client";

import React, { useEffect, useState, use } from "react";
import {
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Wrench,
  AlertTriangle,
  QrCode,
  Download,
  MapPin,
  Phone,
  ThumbsUp,
  XCircle,
} from "lucide-react";
import { buildUpiUri, generateUpiQrDataUrl } from "@/lib/upi";

import { Suspense } from "react";

interface PageProps {
  params: Promise<{ token: string }>;
}

export default function CustomerTrackPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
          <div className="text-center space-y-3">
            <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-slate-400 text-sm font-medium">Fetching Device Health Passbook...</p>
          </div>
        </div>
      }
    >
      <CustomerTrackContent params={params} />
    </Suspense>
  );
}

function CustomerTrackContent({ params }: PageProps) {
  const { token } = use(params);
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [upiQr, setUpiQr] = useState<string>("");
  const [approving, setApproving] = useState(false);
  const [approvedSuccess, setApprovedSuccess] = useState(false);

  useEffect(() => {
    fetch(`/api/track/${token}`)
      .then((res) => {
        if (!res.ok) throw new Error("Job card not found");
        return res.json();
      })
      .then((data) => {
        setJob(data.job);
        setLoading(false);

        // Generate UPI QR if ready for payment
        if (data.job?.shop?.upiVpa) {
          const total = data.job.items?.reduce(
            (acc: number, item: any) => acc + item.sellingPrice,
            0
          ) || 0;

          if (total > 0) {
            generateUpiQrDataUrl({
              vpa: data.job.shop.upiVpa,
              payeeName: data.job.shop.name,
              amount: total,
              transactionNote: data.job.jobNumber,
            }).then(setUpiQr);
          }
        }
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [token]);

  const handleApproveEstimate = async () => {
    setApproving(true);
    try {
      const res = await fetch(`/api/track/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "APPROVE" }),
      });
      const data = await res.json();
      if (data.success) {
        setApprovedSuccess(true);
        setJob((prev: any) => ({ ...prev, status: "APPROVED" }));
      }
    } catch (e) {
      alert("Failed to record approval. Please try again or call the shop.");
    } finally {
      setApproving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-400 text-sm font-medium">Fetching Device Health Passbook...</p>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center max-w-sm w-full space-y-3">
          <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto" />
          <h2 className="text-lg font-bold">Job Slip Not Found</h2>
          <p className="text-sm text-slate-400">
            Please check the link sent to your WhatsApp or contact the shopkeeper.
          </p>
        </div>
      </div>
    );
  }

  const totalBill = job.items?.reduce(
    (acc: number, item: any) => acc + item.sellingPrice,
    0
  ) || 0;

  const steps = [
    { label: "Intake", key: "INTAKE" },
    { label: "Diagnosed", key: "DIAGNOSED" },
    { label: "Estimate", key: "ESTIMATE_SENT" },
    { label: "Repairing", key: "IN_PROGRESS" },
    { label: "Ready", key: "READY" },
    { label: "Delivered", key: "DELIVERED" },
  ];

  const getStepStatus = (stepKey: string) => {
    const order = ["INTAKE", "DIAGNOSED", "ESTIMATE_SENT", "APPROVED", "IN_PROGRESS", "READY", "DELIVERED"];
    const currentIndex = order.indexOf(job.status);
    const stepIndex = order.indexOf(stepKey);

    if (currentIndex >= stepIndex) return "completed";
    if (currentIndex + 1 === stepIndex) return "current";
    return "upcoming";
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16 font-sans">
      {/* Top Shop Banner */}
      <header className="bg-slate-900/90 border-b border-slate-800 px-4 py-3 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-bold text-sm text-white tracking-tight">{job.shop.name}</h1>
            <p className="text-[11px] text-slate-400 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-sky-400 shrink-0" />
              <span className="truncate max-w-[200px]">{job.shop.address}</span>
            </p>
          </div>
          <a
            href={`tel:${job.shop.phone}`}
            className="flex items-center gap-1.5 text-xs font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/30 px-2.5 py-1.5 rounded-lg hover:bg-sky-500/20"
          >
            <Phone className="w-3.5 h-3.5" /> Call Shop
          </a>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 space-y-4">
        {/* Device Health Card Header */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl">
          <div className="flex items-start justify-between">
            <div className="space-y-0.5">
              <span className="text-[11px] font-mono font-medium text-slate-400">
                JOB ID: <strong className="text-white">{job.jobNumber}</strong>
              </span>
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-sky-400" />
                {job.brand} {job.model}
              </h2>
              <p className="text-xs text-slate-300">
                Customer: <strong className="text-slate-100">{job.customer.name}</strong>
              </p>
            </div>

            {/* Status Pill */}
            <div>
              {job.status === "READY" ? (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 animate-pulse">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Ready for Pickup
                </span>
              ) : job.status === "ESTIMATE_SENT" ? (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40">
                  <Clock className="w-3.5 h-3.5" /> Estimate Ready
                </span>
              ) : job.status === "DELIVERED" ? (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-sky-500/20 text-sky-400 border border-sky-500/40">
                  <ShieldCheck className="w-3.5 h-3.5" /> Delivered & Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/40">
                  <Wrench className="w-3.5 h-3.5" /> On Workbench
                </span>
              )}
            </div>
          </div>

          {/* Stepper Progress Bar */}
          <div className="mt-5 pt-3 border-t border-slate-800/80">
            <div className="flex items-center justify-between text-[11px] font-medium text-slate-400">
              {steps.map((s, idx) => {
                const status = getStepStatus(s.key);
                return (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        status === "completed"
                          ? "bg-emerald-500 text-black shadow-md shadow-emerald-500/40"
                          : status === "current"
                          ? "bg-sky-500 text-white ring-2 ring-sky-400/50 animate-pulse"
                          : "bg-slate-800 text-slate-500"
                      }`}
                    >
                      {status === "completed" ? "✓" : idx + 1}
                    </div>
                    <span
                      className={`${
                        status === "completed"
                          ? "text-emerald-400 font-semibold"
                          : status === "current"
                          ? "text-sky-300 font-semibold"
                          : "text-slate-500"
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dead Phone Waiver Note (if applicable) */}
        {job.isDeadOnArrival && (
          <div className="bg-amber-950/40 border border-amber-800/50 rounded-xl p-3 flex gap-2.5 items-start text-xs text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold block text-amber-300">Intake Condition Logged:</strong>
              This device was received in a non-powering state. Internal motherboard and display integrity are verified during diagnosis.
            </div>
          </div>
        )}

        {/* Estimate Approval Callout (Interactive Phase 2) */}
        {job.status === "ESTIMATE_SENT" && (
          <div className="bg-sky-950/40 border-2 border-sky-500/60 rounded-2xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold tracking-wider text-sky-400">
                Action Required
              </span>
              <span className="text-xs font-mono bg-sky-500/20 text-sky-300 px-2 py-0.5 rounded">
                Estimate Ready
              </span>
            </div>

            <div>
              <h3 className="font-bold text-white text-base">Approve Your Repair Estimate</h3>
              <p className="text-xs text-slate-300 mt-1">
                Our technicians have inspected your device. Please review the recommended parts and approve to proceed with fitting.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="bg-slate-900 border border-sky-500/50 p-3 rounded-xl text-center">
                <span className="text-[10px] font-bold text-sky-400 uppercase block">Recommended</span>
                <span className="text-sm font-black text-white mt-1 block">OEM Original</span>
                <span className="text-lg font-extrabold text-sky-300 block">₹{totalBill}</span>
                <span className="text-[10px] text-emerald-400 font-medium">180 Days Full Replacement</span>
              </div>
              <div className="bg-slate-900/60 border border-slate-800 p-3 rounded-xl text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Budget Option</span>
                <span className="text-sm font-black text-slate-300 mt-1 block">First Copy</span>
                <span className="text-lg font-extrabold text-slate-300 block">
                  ₹{Math.round(totalBill * 0.55)}
                </span>
                <span className="text-[10px] text-slate-400">30 Days Testing Window</span>
              </div>
            </div>

            <button
              onClick={handleApproveEstimate}
              disabled={approving || approvedSuccess}
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-xl text-sm transition-all shadow-lg shadow-emerald-600/30 active:scale-95 disabled:opacity-50"
            >
              <ThumbsUp className="w-4 h-4" />
              {approving ? "Recording Approval..." : approvedSuccess ? "Approved! Repair In Progress" : "Approve Estimate (Start Repair)"}
            </button>
          </div>
        )}

        {/* Diagnostic Breakdown & Parts Replaced */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Wrench className="w-4 h-4 text-sky-400" /> Diagnostic & Part Breakdown
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              Total: <strong className="text-white text-sm">₹{totalBill}</strong>
            </span>
          </div>

          {job.diagnosticNote && (
            <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800/80 text-xs">
              <span className="text-slate-400 font-medium block text-[11px] mb-1">
                Technician Inspection Notes:
              </span>
              <p className="text-slate-200">{job.diagnosticNote}</p>
            </div>
          )}

          <div className="space-y-2 pt-1">
            {job.items?.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No parts added yet. Device undergoing inspection.</p>
            ) : (
              job.items?.map((item: any) => (
                <div
                  key={item.id}
                  className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3 space-y-1.5"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-xs text-white">{item.description}</h4>
                      <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold bg-sky-500/10 text-sky-300 border border-sky-500/20 mt-0.5">
                        {item.grade.replace("_", " ")}
                      </span>
                    </div>
                    <span className="font-bold text-sm text-sky-300">₹{item.sellingPrice}</span>
                  </div>

                  {item.whyReplaced && (
                    <p className="text-[11px] text-slate-300 bg-slate-900/60 p-2 rounded border border-slate-800/60">
                      <strong className="text-slate-400">Why changed: </strong>
                      {item.whyReplaced}
                    </p>
                  )}

                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium pt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{item.warrantyDays} Days Digital Warranty Coverage</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Dynamic UPI Payment QR (If Ready for Delivery) */}
        {job.status === "READY" && upiQr && (
          <div className="bg-gradient-to-b from-slate-900 to-slate-900/90 border-2 border-emerald-500/50 rounded-2xl p-4 text-center shadow-xl space-y-3">
            <div className="flex items-center justify-center gap-1.5 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <QrCode className="w-4 h-4" /> Scan & Pay at Counter
            </div>

            <div>
              <span className="text-xs text-slate-400">Exact Bill Amount</span>
              <div className="text-2xl font-black text-white">₹{totalBill}</div>
            </div>

            <div className="flex justify-center my-2">
              <div className="bg-white p-3 rounded-2xl shadow-lg border border-slate-700">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={upiQr} alt="UPI QR" className="w-44 h-44 mx-auto" />
              </div>
            </div>

            <p className="text-[11px] text-slate-400">
              Scan with any UPI app (GPay, PhonePe, Paytm). Amount is automatically locked to avoid counter mistakes.
            </p>

            {job.shop.upiVpa && (
              <a
                href={buildUpiUri({
                  vpa: job.shop.upiVpa,
                  payeeName: job.shop.name,
                  amount: totalBill,
                  transactionNote: job.jobNumber,
                })}
                className="inline-flex items-center justify-center gap-2 w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-colors"
              >
                Pay Directly on This Device (GPay / PhonePe)
              </a>
            )}
          </div>
        )}

        {/* Digital Warranty Passbook & Terms */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 text-xs space-y-2">
          <div className="flex items-center gap-2 text-white font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Paperless Warranty Terms</span>
          </div>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            Your warranty is digitally registered with your mobile number (+{job.customer.phone}) and Serial #{job.jobNumber}. No need to keep or bring crumpled paper receipts.
          </p>
          <ul className="text-[10px] text-slate-400 list-disc list-inside space-y-0.5">
            <li>Covers touch failure, screen flicker, and manufacturing defects.</li>
            <li>Physical glass breakage or subsequent water immersion is not covered.</li>
          </ul>
        </div>
      </main>

      {/* Floating Bottom PDF Download */}
      <footer className="fixed bottom-0 inset-x-0 bg-slate-900/95 border-t border-slate-800 p-3 backdrop-blur-md">
        <div className="max-w-md mx-auto flex items-center justify-between gap-3">
          <button
            onClick={() => window.print()}
            className="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-2 px-3 rounded-xl text-xs border border-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-sky-400" />
            Download Digital Warranty Slip
          </button>
        </div>
      </footer>
    </div>
  );
}
