"use client";

import React, { useEffect, useState, use, Suspense } from "react";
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
  Sparkles,
  Check,
  ArrowRight,
  Camera,
  Layers,
  ChevronRight,
  FileText,
} from "lucide-react";
import { buildUpiUri, generateUpiQrDataUrl } from "@/lib/upi";

interface PageProps {
  params: Promise<{ token: string }>;
}

export default function CustomerTrackPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-100 text-slate-900 flex items-center justify-center p-4">
          <div className="text-center space-y-3">
            <div className="w-10 h-10 border-4 border-sky-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-slate-600 text-sm font-bold">Fetching Device Health Passbook...</p>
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
  const [selectedOptionId, setSelectedOptionId] = useState<string>("");
  const [submittingChoice, setSubmittingChoice] = useState(false);
  const [choiceConfirmed, setChoiceConfirmed] = useState(false);

  useEffect(() => {
    fetch(`/api/track/${token}`)
      .then((res) => {
        if (!res.ok) throw new Error("Job card not found");
        return res.json();
      })
      .then((data) => {
        setJob(data.job);
        setLoading(false);

        // Preselect recommended option if available
        if (data.job?.estimateOptions?.length > 0) {
          const rec = data.job.estimateOptions.find((o: any) => o.isRecommended);
          setSelectedOptionId(rec?.id || data.job.estimateOptions[0]?.id);
        }

        // Generate UPI QR if ready for payment
        if (data.job?.shop?.upiVpa) {
          const total =
            data.job.items?.reduce(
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

  const handleConfirmChoice = async () => {
    const selected = job.estimateOptions?.find((o: any) => o.id === selectedOptionId);
    if (!selected) return;

    setSubmittingChoice(true);
    try {
      const res = await fetch(`/api/track/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CHOOSE_PART_OPTION",
          optionId: selected.id,
          optionName: selected.name,
          price: selected.price,
          grade: selected.grade,
          warrantyDays: selected.warrantyDays,
          description: selected.description,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setChoiceConfirmed(true);
        setJob((prev: any) => ({
          ...prev,
          status: "APPROVED",
          selectedOptionName: `${selected.name} (₹${selected.price})`,
          items: [
            {
              id: "item_approved",
              description: `${selected.name} - ${prev.brand} ${prev.model}`,
              grade: selected.grade,
              whyReplaced: selected.description,
              sellingPrice: selected.price,
              warrantyDays: selected.warrantyDays,
            },
          ],
        }));
      }
    } catch {
      alert("Failed to submit choice. Please call the shop directly.");
    } finally {
      setSubmittingChoice(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 text-slate-800 flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-sky-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-600 text-sm font-bold">Connecting to Bench Passbook...</p>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-slate-100 text-slate-800 flex items-center justify-center p-4">
        <div className="glass-panel border-2 border-slate-300 rounded-3xl p-8 text-center max-w-sm w-full space-y-3 shadow-xl">
          <AlertTriangle className="w-14 h-14 text-amber-500 mx-auto" />
          <h2 className="text-xl font-black text-slate-900">Job Slip Not Found</h2>
          <p className="text-xs font-semibold text-slate-500">
            Please check the link sent to your WhatsApp or contact the shopkeeper.
          </p>
        </div>
      </div>
    );
  }

  const totalBill =
    job.items?.reduce((acc: number, item: any) => acc + item.sellingPrice, 0) || 0;

  // Timeline Step Status Evaluator
  const getTimelineStatus = (stepIndex: number) => {
    const order = ["INTAKE", "DIAGNOSED", "ESTIMATE_SENT", "APPROVED", "IN_PROGRESS", "READY", "DELIVERED"];
    const currentIdx = order.indexOf(job.status);
    // 0: Intake, 1: Diagnosed, 2: Estimate, 3: Fitting, 4: Ready
    const mappedCurrent = currentIdx <= 0 ? 0 : currentIdx <= 2 ? 1 : currentIdx <= 4 ? 2 : 3;

    if (mappedCurrent > stepIndex) return "completed";
    if (mappedCurrent === stepIndex) return "current";
    return "upcoming";
  };

  return (
    <div className="min-h-screen text-slate-900 pb-28 font-sans selection:bg-sky-200">
      {/* Top Shop Banner (Frosted White Glass) */}
      <header className="glass-panel sticky top-0 z-40 px-4 py-3 border-b border-slate-200/90 shadow-xs">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-black text-base text-slate-900 tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
              {job.shop.name}
            </h1>
            <p className="text-xs text-slate-500 font-semibold flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-sky-600 shrink-0" />
              <span className="truncate max-w-[220px] sm:max-w-sm">{job.shop.address}</span>
            </p>
          </div>
          <a
            href={`tel:${job.shop.phone}`}
            className="flex items-center gap-1.5 text-xs font-black bg-sky-50 text-sky-800 border-2 border-sky-200 px-3 py-1.5 rounded-xl hover:bg-sky-100 transition-colors shadow-xs"
          >
            <Phone className="w-3.5 h-3.5 text-sky-600" /> Call Shop
          </a>
        </div>
      </header>

      <main className="max-w-xl mx-auto p-4 sm:p-5 space-y-5">
        {/* Device Health Card Summary */}
        <div className="glass-card rounded-3xl p-5 shadow-sm space-y-3.5 border-2 border-white/80">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-black text-slate-900 bg-slate-100 border border-slate-300 px-2.5 py-0.5 rounded-md">
                  {job.jobNumber}
                </span>
                <span className="text-xs text-slate-500 font-bold">• Live Bench Passbook</span>
              </div>
              <h2 className="text-xl font-black text-slate-900 flex items-center gap-2 tracking-tight mt-1">
                <Smartphone className="w-5 h-5 text-sky-600" />
                {job.brand} {job.model}
              </h2>
              <p className="text-xs font-bold text-slate-600">
                Customer: <strong className="text-slate-900">{job.customer.name}</strong>
              </p>
            </div>

            {/* Traffic-light status pill */}
            <div>
              {job.status === "READY" ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-950 border-2 border-emerald-400 shadow-sm animate-pulse">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Ready for Pickup
                </span>
              ) : job.status === "ESTIMATE_SENT" ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black bg-amber-100 text-amber-950 border-2 border-amber-400 shadow-sm animate-bounce">
                  <Clock className="w-4 h-4 text-amber-600" /> Action: Choose Part
                </span>
              ) : job.status === "APPROVED" || job.status === "IN_PROGRESS" ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black bg-sky-100 text-sky-950 border-2 border-sky-400 shadow-sm">
                  <Wrench className="w-4 h-4 text-sky-600" /> Fitting Part on Bench
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black bg-slate-100 text-slate-800 border-2 border-slate-300">
                  <Clock className="w-4 h-4 text-slate-500" /> Under Bench Inspection
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Vertical Delivery-Style Diagnostic Timeline */}
        <div className="glass-card rounded-3xl p-5 shadow-sm space-y-4 border border-slate-200">
          <h3 className="font-black text-sm uppercase tracking-wider text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-sky-600" />
            Live Diagnostic Journey Timeline
          </h3>

          <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            {/* Step 1: Counter Intake & Proof Photos */}
            <div className="relative">
              <span className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                getTimelineStatus(0) === "completed" || getTimelineStatus(0) === "current"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-slate-200 text-slate-500"
              }`}>
                ✓
              </span>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-black text-sm text-slate-900">1. Counter Intake & Physical Condition Logged</h4>
                  <span className="text-[10px] font-bold text-slate-400">Step Passed</span>
                </div>
                <p className="text-xs text-slate-600 font-medium">
                  Reported: &ldquo;{job.reportedIssue}&rdquo;
                </p>

                {/* Pre-repair Damage Photos Displayed Immediately */}
                {job.intakePhotos && job.intakePhotos.length > 0 && (
                  <div className="pt-2">
                    <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1 mb-1.5">
                      <Camera className="w-3.5 h-3.5 text-sky-600" /> Intake Proof Photos (Logged by Shopkeeper):
                    </span>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {job.intakePhotos.map((img: string, idx: number) => (
                        <div key={idx} className="relative w-24 h-24 rounded-xl overflow-hidden border-2 border-slate-200 shrink-0 shadow-xs">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={img} alt="Intake proof" className="w-full h-full object-cover" />
                          <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[8px] font-bold text-center py-0.5">
                            Counter Proof #{idx + 1}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Step 2: Bench Diagnosis */}
            <div className="relative">
              <span className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                getTimelineStatus(1) === "completed"
                  ? "bg-emerald-600 text-white"
                  : getTimelineStatus(1) === "current"
                  ? "bg-amber-500 text-white animate-pulse"
                  : "bg-slate-200 text-slate-500"
              }`}>
                2
              </span>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-black text-sm text-slate-900">2. Bench Inspection & Diagnosis</h4>
                  <span className="text-[10px] font-bold text-slate-400">
                    {getTimelineStatus(1) === "completed" ? "Completed" : "In Progress"}
                  </span>
                </div>
                {job.diagnosticNote ? (
                  <div className="bg-slate-100 p-3 rounded-xl border border-slate-200 text-xs text-slate-800 font-semibold leading-relaxed">
                    <strong className="text-slate-900 block font-black text-[11px] mb-0.5">Technician Findings:</strong>
                    {job.diagnosticNote}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">Technician is examining device under microscope.</p>
                )}
              </div>
            </div>

            {/* Step 3: Part Approval & Fitting */}
            <div className="relative">
              <span className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                getTimelineStatus(2) === "completed"
                  ? "bg-emerald-600 text-white"
                  : getTimelineStatus(2) === "current"
                  ? "bg-sky-600 text-white ring-4 ring-sky-200"
                  : "bg-slate-200 text-slate-500"
              }`}>
                3
              </span>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-black text-sm text-slate-900">3. Part Selection & Installation</h4>
                  <span className="text-[10px] font-bold text-slate-400">
                    {job.selectedOptionName ? "Choice Approved" : "Awaiting Choice"}
                  </span>
                </div>
                {job.selectedOptionName && (
                  <div className="bg-emerald-50 border border-emerald-300 p-2.5 rounded-xl text-xs text-emerald-950 font-bold">
                    ✓ You Selected: <strong>{job.selectedOptionName}</strong>
                  </div>
                )}
              </div>
            </div>

            {/* Step 4: Ready for Delivery */}
            <div className="relative">
              <span className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                getTimelineStatus(3) === "completed" || getTimelineStatus(3) === "current"
                  ? "bg-emerald-600 text-white ring-4 ring-emerald-200"
                  : "bg-slate-200 text-slate-500"
              }`}>
                4
              </span>
              <div className="space-y-1">
                <h4 className="font-black text-sm text-slate-900">4. Bench Testing & Counter Delivery</h4>
                <p className="text-xs text-slate-600 font-medium">
                  {job.status === "READY"
                    ? "Device passed quality check! Ready for pickup at Sai Mobiles."
                    : "Will be verified once part installation and touch calibration is complete."}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Choice Selection Section (Interactive Phase) */}
        {job.status === "ESTIMATE_SENT" && job.estimateOptions?.length > 0 && (
          <div className="glass-panel border-2 border-sky-500 rounded-3xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-sky-600" />
                <h3 className="font-black text-base text-slate-900">
                  Select Your Preferred Repair Option
                </h3>
              </div>
              <span className="text-[11px] font-black bg-sky-100 text-sky-900 px-2.5 py-0.5 rounded-full">
                {job.estimateOptions.length} Choices
              </span>
            </div>

            <p className="text-xs font-semibold text-slate-600">
              Please choose the quality and warranty tier you prefer. Your decision is instantly transmitted to the technician&apos;s workbench.
            </p>

            {/* Options Radio List */}
            <div className="grid grid-cols-1 gap-3">
              {job.estimateOptions.map((option: any) => {
                const isSelected = selectedOptionId === option.id;
                return (
                  <div
                    key={option.id}
                    onClick={() => setSelectedOptionId(option.id)}
                    className={`relative cursor-pointer rounded-2xl p-4 border-2 transition-all flex flex-col justify-between ${
                      isSelected
                        ? "bg-sky-50 border-sky-600 shadow-md ring-2 ring-sky-600/30"
                        : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {option.isRecommended && (
                      <span className="absolute -top-2.5 right-4 bg-sky-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                        Recommended
                      </span>
                    )}

                    <div>
                      <div className="flex items-start justify-between">
                        <div className="space-y-0.5">
                          <h4 className="font-black text-sm text-slate-900">{option.name}</h4>
                          <span className="inline-block text-[11px] font-bold text-slate-600">
                            {option.accuracy || option.grade}
                          </span>
                        </div>
                        <div
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                            isSelected
                              ? "border-sky-600 bg-sky-600 text-white"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
                        </div>
                      </div>

                      <div className="mt-2.5">
                        <span className="text-2xl font-black text-slate-900">
                          ₹{option.price}
                        </span>
                      </div>

                      <p className="text-xs font-medium text-slate-600 mt-1.5 leading-relaxed">
                        {option.description}
                      </p>
                    </div>

                    <div className="mt-3.5 pt-2.5 border-t border-slate-200 flex items-center gap-1.5 text-xs font-black text-emerald-800">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>{option.warrantyDays} Days Replacement Warranty</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Dynamic UPI Payment QR (If Ready for Delivery) */}
        {job.status === "READY" && upiQr && (
          <div className="glass-panel border-2 border-emerald-500 rounded-3xl p-5 text-center shadow-md space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-900 uppercase tracking-wider">
              <QrCode className="w-4 h-4 text-emerald-600" /> Scan & Settle at Counter
            </div>

            <div>
              <span className="text-xs font-bold text-slate-500">Total Payable Amount</span>
              <div className="text-3xl font-black text-slate-900">₹{totalBill}</div>
            </div>

            <div className="flex justify-center my-1">
              <div className="bg-white p-4 rounded-2xl border-2 border-slate-200 shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={upiQr} alt="UPI QR" className="w-44 h-44 mx-auto" />
              </div>
            </div>

            <p className="text-xs font-semibold text-slate-600 max-w-sm mx-auto">
              Scan with any UPI app (GPay, PhonePe, Paytm). The exact ₹{totalBill} and Job #{job.jobNumber} are pre-filled so you don&apos;t have to type anything.
            </p>

            {job.shop.upiVpa && (
              <a
                href={buildUpiUri({
                  vpa: job.shop.upiVpa,
                  payeeName: job.shop.name,
                  amount: totalBill,
                  transactionNote: job.jobNumber,
                })}
                className="inline-flex items-center justify-center gap-2 w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3 px-4 rounded-xl text-xs transition-colors shadow-md shadow-emerald-600/25"
              >
                Pay Directly on This Phone (GPay / PhonePe)
              </a>
            )}
          </div>
        )}

        {/* Digital Warranty Passbook & Terms */}
        <div className="glass-card rounded-3xl p-5 text-xs space-y-2 border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2 text-slate-900 font-black text-sm">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Paperless Digital Warranty Passbook</span>
          </div>
          <p className="text-slate-600 text-xs font-medium leading-relaxed">
            Your warranty is digitally registered with your mobile number (+{job.customer.phone}) and Serial #{job.jobNumber}. No need to keep or bring back crumpled paper receipts.
          </p>
        </div>
      </main>

      {/* Sticky Bottom Action Bar for Frictionless Approvals */}
      {job.status === "ESTIMATE_SENT" && (
        <div className="fixed bottom-0 inset-x-0 glass-panel border-t-2 border-sky-400 p-3.5 backdrop-blur-xl z-50 shadow-2xl">
          <div className="max-w-xl mx-auto flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-slate-500 block">Selected Option:</span>
              <span className="text-sm font-black text-slate-900 truncate block max-w-[160px] sm:max-w-xs">
                {job.estimateOptions?.find((o: any) => o.id === selectedOptionId)?.name || "Select an option"}
              </span>
            </div>

            <button
              onClick={handleConfirmChoice}
              disabled={submittingChoice || choiceConfirmed}
              className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3 px-6 rounded-2xl text-sm transition-all shadow-lg shadow-emerald-600/30 active:scale-95 disabled:opacity-50"
            >
              <ThumbsUp className="w-4 h-4" />
              {submittingChoice
                ? "Submitting..."
                : choiceConfirmed
                ? "✓ Choice Sent!"
                : "Approve Selected Estimate"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
