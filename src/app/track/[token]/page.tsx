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
} from "lucide-react";
import { buildUpiUri, generateUpiQrDataUrl } from "@/lib/upi";

interface PageProps {
  params: Promise<{ token: string }>;
}

export default function CustomerTrackPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4">
          <div className="text-center space-y-3">
            <div className="w-10 h-10 border-4 border-sky-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-slate-600 text-sm font-medium">Fetching Device Health Passbook...</p>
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
      <div className="min-h-screen bg-slate-50 text-slate-800 flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-sky-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-600 text-sm font-medium">Fetching Device Health Passbook...</p>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center max-w-sm w-full space-y-3 shadow-lg">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
          <h2 className="text-lg font-bold text-slate-900">Job Slip Not Found</h2>
          <p className="text-sm text-slate-500">
            Please check the link sent to your WhatsApp or contact the shopkeeper.
          </p>
        </div>
      </div>
    );
  }

  const totalBill =
    job.items?.reduce((acc: number, item: any) => acc + item.sellingPrice, 0) || 0;

  const steps = [
    { label: "Intake", key: "INTAKE" },
    { label: "Diagnosed", key: "DIAGNOSED" },
    { label: "Estimate", key: "ESTIMATE_SENT" },
    { label: "Repairing", key: "IN_PROGRESS" },
    { label: "Ready", key: "READY" },
    { label: "Delivered", key: "DELIVERED" },
  ];

  const getStepStatus = (stepKey: string) => {
    const order = [
      "INTAKE",
      "DIAGNOSED",
      "ESTIMATE_SENT",
      "APPROVED",
      "IN_PROGRESS",
      "READY",
      "DELIVERED",
    ];
    const currentIndex = order.indexOf(job.status);
    const stepIndex = order.indexOf(stepKey);

    if (currentIndex >= stepIndex) return "completed";
    if (currentIndex + 1 === stepIndex) return "current";
    return "upcoming";
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 font-sans selection:bg-sky-100">
      {/* Top Shop Banner (Clean White Header) */}
      <header className="bg-white border-b border-slate-200 px-4 py-3 sticky top-0 z-40 shadow-xs">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-bold text-base text-slate-900 tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
              {job.shop.name}
            </h1>
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-sky-600 shrink-0" />
              <span className="truncate max-w-[240px] sm:max-w-md">{job.shop.address}</span>
            </p>
          </div>
          <a
            href={`tel:${job.shop.phone}`}
            className="flex items-center gap-1.5 text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200 px-3 py-1.5 rounded-xl hover:bg-sky-100 transition-colors shadow-xs"
          >
            <Phone className="w-3.5 h-3.5" /> Call Shop
          </a>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 sm:p-6 space-y-5">
        {/* Device Health Card Header */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-md">
                  {job.jobNumber}
                </span>
                <span className="text-xs text-slate-400">• Passbook Verified</span>
              </div>
              <h2 className="text-xl font-black text-slate-900 flex items-center gap-2 tracking-tight">
                <Smartphone className="w-5 h-5 text-sky-600" />
                {job.brand} {job.model}
              </h2>
              <p className="text-xs text-slate-600">
                Customer: <strong className="text-slate-800">{job.customer.name}</strong>
              </p>
            </div>

            {/* Status Pill */}
            <div>
              {job.status === "READY" ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-300 shadow-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Ready for Pickup
                </span>
              ) : job.status === "ESTIMATE_SENT" ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-300 shadow-xs">
                  <Clock className="w-4 h-4 text-amber-600" /> Your Action Needed: Choose Part
                </span>
              ) : job.status === "APPROVED" ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-300 shadow-xs">
                  <Wrench className="w-4 h-4 text-sky-600 animate-spin" /> Part Approved: Fitting in Progress
                </span>
              ) : job.status === "DELIVERED" ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300 shadow-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> Delivered & Active Warranty
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-300 shadow-xs">
                  <Wrench className="w-4 h-4 text-indigo-600" /> Under Bench Inspection
                </span>
              )}
            </div>
          </div>

          {/* Stepper Progress Bar */}
          <div className="pt-3 border-t border-slate-100">
            <div className="grid grid-cols-6 gap-1 text-center">
              {steps.map((s, idx) => {
                const status = getStepStatus(s.key);
                return (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                        status === "completed"
                          ? "bg-emerald-600 text-white shadow-xs"
                          : status === "current"
                          ? "bg-sky-600 text-white ring-4 ring-sky-100 animate-pulse"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {status === "completed" ? "✓" : idx + 1}
                    </div>
                    <span
                      className={`text-[10px] sm:text-xs truncate max-w-full ${
                        status === "completed"
                          ? "text-emerald-700 font-bold"
                          : status === "current"
                          ? "text-sky-700 font-bold"
                          : "text-slate-400"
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

        {/* Customer Choice Selection Section (Interactive Ground Reality) */}
        {job.status === "ESTIMATE_SENT" && job.estimateOptions?.length > 0 && (
          <div className="bg-white border-2 border-sky-500/80 rounded-2xl p-5 shadow-md space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-sky-600" />
                <h3 className="font-black text-base text-slate-900">
                  Select Your Preferred Repair Option
                </h3>
              </div>
              <span className="text-[11px] font-bold bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full">
                {job.estimateOptions.length} Choices Available
              </span>
            </div>

            <p className="text-xs text-slate-600">
              The technician at <strong>{job.shop.name}</strong> has diagnosed your device and provided these options. Please select the grade you prefer and confirm:
            </p>

            {/* Options Radio List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {job.estimateOptions.map((option: any) => {
                const isSelected = selectedOptionId === option.id;
                return (
                  <div
                    key={option.id}
                    onClick={() => setSelectedOptionId(option.id)}
                    className={`relative cursor-pointer rounded-2xl p-4 border-2 transition-all flex flex-col justify-between ${
                      isSelected
                        ? "bg-sky-50/70 border-sky-600 shadow-md ring-2 ring-sky-600/20"
                        : "bg-slate-50/50 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    {option.isRecommended && (
                      <span className="absolute -top-2.5 right-4 bg-sky-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                        Recommended
                      </span>
                    )}

                    <div>
                      <div className="flex items-start justify-between">
                        <div className="space-y-0.5">
                          <h4 className="font-bold text-sm text-slate-900">{option.name}</h4>
                          <span className="inline-block text-[11px] font-semibold text-slate-600">
                            {option.accuracy || option.grade}
                          </span>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            isSelected
                              ? "border-sky-600 bg-sky-600 text-white"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                      </div>

                      <div className="mt-3">
                        <span className="text-2xl font-black text-slate-900">
                          ₹{option.price}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                        {option.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>{option.warrantyDays} Days Replacement Warranty</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Confirm Choice CTA Button */}
            <button
              onClick={handleConfirmChoice}
              disabled={submittingChoice || choiceConfirmed}
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 px-6 rounded-xl text-sm transition-all shadow-lg shadow-emerald-600/20 active:scale-98 disabled:opacity-50"
            >
              <ThumbsUp className="w-4 h-4" />
              {submittingChoice
                ? "Submitting Your Choice..."
                : choiceConfirmed
                ? "✓ Choice Submitted to Karigar!"
                : "Confirm & Approve Selected Part"}
            </button>

            <p className="text-[11px] text-slate-500 text-center">
              Once approved, the technician workbench is instantly alerted with your preferred part.
            </p>
          </div>
        )}

        {/* Customer Choice Banner (Once Approved) */}
        {job.selectedOptionName && (
          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 flex items-start gap-3 shadow-xs">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block">
                Customer Part Preference Confirmed
              </span>
              <p className="text-sm font-black text-slate-900 mt-0.5">
                {job.selectedOptionName}
              </p>
              <p className="text-xs text-emerald-700 mt-1">
                The technician has been notified and has received your authorization to fit this part.
              </p>
            </div>
          </div>
        )}

        {/* Dead Phone Waiver Note (if applicable) */}
        {job.isDeadOnArrival && (
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex gap-3 items-start text-xs text-amber-900">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold text-amber-900 block text-sm mb-0.5">
                Intake Condition Logged (No Power / Dead Phone):
              </strong>
              This device was received in a non-powering state at the counter. Internal motherboard and display integrity are verified on the workbench.
            </div>
          </div>
        )}

        {/* Diagnostic Breakdown & Parts Replaced */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <Wrench className="w-4 h-4 text-sky-600" /> Diagnosis & Repair Breakdown
            </h3>
            <span className="text-xs text-slate-500">
              Total Amount: <strong className="text-slate-900 text-base">₹{totalBill}</strong>
            </span>
          </div>

          {job.diagnosticNote && (
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
              <span className="text-slate-500 font-semibold block text-[11px] mb-1">
                Karigar (Technician) Bench Findings:
              </span>
              <p className="text-slate-800 leading-relaxed font-medium">{job.diagnosticNote}</p>
            </div>
          )}

          <div className="space-y-2.5 pt-1">
            {job.items?.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">
                Device currently undergoing bench inspection. Part estimates will appear here shortly.
              </p>
            ) : (
              job.items?.map((item: any) => (
                <div
                  key={item.id}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{item.description}</h4>
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800 mt-1">
                        {item.grade.replace("_", " ")}
                      </span>
                    </div>
                    <span className="font-black text-base text-slate-900">
                      ₹{item.sellingPrice}
                    </span>
                  </div>

                  {item.whyReplaced && (
                    <p className="text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200">
                      <strong className="text-slate-800">Why changed: </strong>
                      {item.whyReplaced}
                    </p>
                  )}

                  <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold pt-0.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>{item.warrantyDays} Days Digital Warranty Active</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Dynamic UPI Payment QR (If Ready for Delivery) */}
        {job.status === "READY" && upiQr && (
          <div className="bg-white border-2 border-emerald-500 rounded-2xl p-5 text-center shadow-md space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wider">
              <QrCode className="w-4 h-4" /> Scan & Settle at Counter
            </div>

            <div>
              <span className="text-xs text-slate-500">Total Payable Amount</span>
              <div className="text-3xl font-black text-slate-900">₹{totalBill}</div>
            </div>

            <div className="flex justify-center my-1">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 shadow-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={upiQr} alt="UPI QR" className="w-44 h-44 mx-auto" />
              </div>
            </div>

            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Scan with any UPI app (GPay, PhonePe, Paytm). The exact ₹{totalBill} and Job ID are pre-filled so you don&apos;t have to type anything.
            </p>

            {job.shop.upiVpa && (
              <a
                href={buildUpiUri({
                  vpa: job.shop.upiVpa,
                  payeeName: job.shop.name,
                  amount: totalBill,
                  transactionNote: job.jobNumber,
                })}
                className="inline-flex items-center justify-center gap-2 w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors shadow-md shadow-emerald-600/20"
              >
                Pay Directly on This Device (GPay / PhonePe)
              </a>
            )}
          </div>
        )}

        {/* Digital Warranty Passbook & Terms */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 text-xs space-y-2.5 shadow-xs">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Paperless Digital Warranty Passbook</span>
          </div>
          <p className="text-slate-600 text-xs leading-relaxed">
            Your warranty is digitally registered with your mobile number (+{job.customer.phone}) and Serial #{job.jobNumber}. No need to preserve or bring crumpled thermal paper slips back.
          </p>
          <ul className="text-xs text-slate-500 list-disc list-inside space-y-1 pt-1">
            <li>Covers touch failure, screen flicker, battery degradation, and manufacturing defects.</li>
            <li>Physical impact, screen shattering, or post-repair water immersion is excluded.</li>
          </ul>
        </div>
      </main>

      {/* Floating Bottom PDF Download */}
      <footer className="fixed bottom-0 inset-x-0 bg-white/95 border-t border-slate-200 p-3.5 backdrop-blur-md z-30 shadow-md">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
          <button
            onClick={() => window.print()}
            className="flex-1 flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-2.5 px-4 rounded-xl text-xs border border-slate-200 transition-colors shadow-xs"
          >
            <Download className="w-4 h-4 text-sky-600" />
            Download Digital Warranty Slip (PDF)
          </button>
        </div>
      </footer>
    </div>
  );
}
