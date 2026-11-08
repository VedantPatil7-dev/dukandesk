"use client";

import React, { useState, useEffect } from "react";
import {
  Smartphone,
  Wrench,
  CheckCircle2,
  Clock,
  Printer,
  Share2,
  Plus,
  Zap,
  Search,
  Lock,
  Camera,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  Receipt,
  RotateCcw,
  Store,
  UserCheck,
  Star,
  ExternalLink,
  DollarSign,
  AlertCircle,
  Sparkles,
  Sliders,
  Bell,
  Trash2,
} from "lucide-react";
import { PatternLock } from "@/components/PatternLock";
import { ThermalSticker } from "@/components/ThermalSticker";
import { WhatsAppLinkBuilder } from "@/lib/whatsapp";
import { generateUpiQrDataUrl } from "@/lib/upi";

interface EstimateOption {
  id: string;
  name: string;
  grade: string;
  price: number;
  warrantyDays: number;
  accuracy: string;
  description: string;
  isRecommended: boolean;
}

export default function CounterTerminal() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<"OWNER" | "TECHNICIAN">("OWNER");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals & Active State
  const [showIntakeModal, setShowIntakeModal] = useState(false);
  const [isRushMode, setIsRushMode] = useState(false);
  const [selectedStickerJob, setSelectedStickerJob] = useState<any | null>(null);
  const [checkoutJob, setCheckoutJob] = useState<any | null>(null);
  const [showLedgerModal, setShowLedgerModal] = useState(false);

  // Karigar Diagnosis & Options Builder Modal
  const [diagnosingJob, setDiagnosingJob] = useState<any | null>(null);
  const [diagnosticNote, setDiagnosticNote] = useState("");
  const [estimateOptions, setEstimateOptions] = useState<EstimateOption[]>([]);

  // Form State for Intake
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [brand, setBrand] = useState("Apple");
  const [model, setModel] = useState("iPhone 13 (128 GB)");
  const [reportedIssue, setReportedIssue] = useState("Front glass broken, touch dead");
  const [isDeadOnArrival, setIsDeadOnArrival] = useState(false);
  const [simTrayReturned, setSimTrayReturned] = useState(true);
  const [patternCode, setPatternCode] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [checklist, setChecklist] = useState<Record<string, boolean>>({
    frontGlassBroken: true,
    touchResponding: false,
    chargingPortOk: true,
    bodyDentScratch: false,
    waterContact: false,
  });

  // Checkout State
  const [invoiceType, setInvoiceType] = useState<"CASH_MEMO" | "GST_TAX_INVOICE">("CASH_MEMO");
  const [paymentMode, setPaymentMode] = useState<"CASH" | "UPI" | "SPLIT">("UPI");
  const [cashAmount, setCashAmount] = useState(0);
  const [upiAmount, setUpiAmount] = useState(0);
  const [checkoutUpiQr, setCheckoutUpiQr] = useState("");

  const loadJobs = () => {
    fetch(`/api/jobs?role=${role}&status=${statusFilter}&search=${encodeURIComponent(searchQuery)}`)
      .then((res) => res.json())
      .then((data) => {
        setJobs(data.jobs || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadJobs();
  }, [role, statusFilter, searchQuery]);

  const handleCreateJob = async () => {
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName || "Walk-in Customer",
          customerPhone,
          brand,
          model,
          reportedIssue,
          isDeadOnArrival,
          simTrayReturned,
          patternCode,
          pinCode,
          checklist,
          isRushMode,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setShowIntakeModal(false);
        loadJobs();

        // Automatically prompt to open WhatsApp or Print Sticker
        if (data.waLink) {
          window.open(data.waLink, "_blank");
        }
        setSelectedStickerJob(data.job);
      } else {
        alert(data.error || "Failed to create job");
      }
    } catch {
      alert("Error submitting intake form");
    }
  };

  const handleOpenDiagnosis = (job: any) => {
    setDiagnosingJob(job);
    setDiagnosticNote(job.diagnosticNote || "");

    let existingOptions: EstimateOption[] = [];
    try {
      existingOptions = JSON.parse(job.estimateOptions || "[]");
    } catch {}

    if (existingOptions.length === 0) {
      // Default 3 standard options tailored for the device
      existingOptions = [
        {
          id: `opt_oem_${Date.now()}`,
          name: "OEM Original Grade",
          grade: "OEM_ORIGINAL",
          price: 3400,
          warrantyDays: 180,
          accuracy: "100% Color & Touch Accuracy",
          description: "Full OEM panel replacement. Direct 180-day guarantee.",
          isRecommended: true,
        },
        {
          id: `opt_copy_${Date.now()}`,
          name: "First Copy / Grade A",
          grade: "FIRST_COPY",
          price: 1750,
          warrantyDays: 30,
          accuracy: "80% Brightness & Refresh",
          description: "Affordable reliable daily display with 30-day testing window.",
          isRecommended: false,
        },
        {
          id: `opt_chip_${Date.now()}`,
          name: "Chipset / IC Repair",
          grade: "IC_CHIP_LEVEL",
          price: 1200,
          warrantyDays: 15,
          accuracy: "Micro-soldering fix",
          description: "Board-level micro soldering. Saves original motherboard.",
          isRecommended: false,
        },
      ];
    }
    setEstimateOptions(existingOptions);
  };

  const handleSaveDiagnosisAndSend = async () => {
    if (!diagnosingJob) return;

    try {
      const res = await fetch(`/api/jobs/${diagnosingJob.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "ESTIMATE_SENT",
          diagnosticNote,
          estimateOptions,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setDiagnosingJob(null);
        loadJobs();
        if (data.waLink) {
          window.open(data.waLink, "_blank");
        }
      }
    } catch {
      alert("Failed to save diagnosis and options");
    }
  };

  const handleAcknowledgeAlert = async (jobId: string) => {
    try {
      await fetch(`/api/jobs/${jobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dismissAlert: true,
          status: "IN_PROGRESS",
        }),
      });
      loadJobs();
    } catch {
      alert("Failed to acknowledge alert");
    }
  };

  const handleStatusChange = async (jobId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        loadJobs();
        if (data.waLink) {
          window.open(data.waLink, "_blank");
        }
      }
    } catch {
      alert("Failed to update status");
    }
  };

  const handleOpenCheckout = (job: any) => {
    const total =
      job.items?.reduce((acc: number, item: any) => acc + item.sellingPrice, 0) || 0;
    setCheckoutJob(job);
    setUpiAmount(total);
    setCashAmount(0);

    generateUpiQrDataUrl({
      vpa: "saimobiles@okaxis",
      payeeName: "Sai Mobiles & Service",
      amount: total,
      transactionNote: job.jobNumber,
    }).then(setCheckoutUpiQr);
  };

  const handleSettleCheckout = async () => {
    if (!checkoutJob) return;
    const subtotal =
      checkoutJob.items?.reduce((acc: number, i: any) => acc + i.sellingPrice, 0) || 0;

    try {
      const res = await fetch(`/api/jobs/${checkoutJob.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceData: {
            subtotal,
            invoiceType,
            paymentMode,
            cashPaid:
              paymentMode === "CASH" ? subtotal : paymentMode === "SPLIT" ? cashAmount : 0,
            upiPaid:
              paymentMode === "UPI" ? subtotal : paymentMode === "SPLIT" ? upiAmount : 0,
          },
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCheckoutJob(null);
        loadJobs();
        alert(`Bill Settled! Invoice ${data.invoice.invoiceNumber} Generated.`);
      }
    } catch {
      alert("Failed to settle bill");
    }
  };

  // Quick chips for brands & common issues
  const brands = ["Apple", "Samsung", "Xiaomi", "Vivo", "Oppo", "OnePlus", "Realme"];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-sky-100">
      {/* Top Navbar (Clean White Design) */}
      <header className="bg-white border-b border-slate-200 px-4 py-3.5 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center shadow-md shadow-sky-600/20">
              <Store className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-black text-xl tracking-tight text-slate-900">DUKANDESK</h1>
                <span className="text-[10px] bg-sky-100 text-sky-800 border border-sky-300 font-bold px-2 py-0.5 rounded-full uppercase">
                  Terminal #01
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">Sai Mobiles & Service • Lamington Road</p>
            </div>
          </div>

          {/* Role Pill & Quick Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Role Switcher */}
            <div className="bg-slate-100 p-1 rounded-xl border border-slate-200 flex items-center text-xs">
              <button
                onClick={() => setRole("OWNER")}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  role === "OWNER"
                    ? "bg-white text-sky-700 shadow-sm border border-slate-200"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Owner View (Full Margins)
              </button>
              <button
                onClick={() => setRole("TECHNICIAN")}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  role === "TECHNICIAN"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Karigar View (Workbench)
              </button>
            </div>

            {role === "OWNER" && (
              <button
                onClick={() => setShowLedgerModal(true)}
                className="flex items-center gap-1.5 text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-3 py-2 rounded-xl transition-colors shadow-xs"
              >
                <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                Ledger & Udhari
              </button>
            )}

            <button
              onClick={() => {
                setIsRushMode(true);
                setShowIntakeModal(true);
              }}
              className="flex items-center gap-1.5 text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 px-3.5 py-2 rounded-xl shadow-xs transition-all active:scale-95"
            >
              <Zap className="w-3.5 h-3.5 fill-slate-950" />
              15s Rush Intake
            </button>

            <button
              onClick={() => {
                setIsRushMode(false);
                setShowIntakeModal(true);
              }}
              className="flex items-center gap-1.5 text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-xl shadow-md shadow-sky-600/20 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              + 60s Intake
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto w-full p-4 sm:p-6 space-y-5 flex-1">
        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white border border-slate-200 p-3 rounded-2xl shadow-xs">
          {/* Status Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto text-xs pb-1 sm:pb-0">
            {["ALL", "INTAKE", "ESTIMATE_SENT", "APPROVED", "IN_PROGRESS", "READY", "DELIVERED"].map(
              (tab) => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                    statusFilter === tab
                      ? "bg-sky-600 text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {tab.replace("_", " ")}
                </button>
              )
            )}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[260px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search Phone, Job #, or Customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-sky-500 focus:bg-white"
            />
          </div>
        </div>

        {/* Jobs Grid */}
        {loading ? (
          <div className="text-center py-20 text-slate-500 text-sm">
            <div className="w-8 h-8 border-3 border-sky-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            Loading workbench jobs...
          </div>
        ) : jobs.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center max-w-md mx-auto space-y-3 shadow-xs">
            <Smartphone className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">No Jobs Found</h3>
            <p className="text-xs text-slate-500">
              Tap the <strong>+ 60s Intake</strong> or <strong>15s Rush Intake</strong> button above to accept a walk-in gadget.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {jobs.map((job) => {
              const totalBill =
                job.items?.reduce((acc: number, i: any) => acc + i.sellingPrice, 0) || 0;
              const totalCost =
                job.items?.reduce((acc: number, i: any) => acc + (i.costPrice || 0), 0) || 0;
              const netMargin = totalBill - totalCost;

              return (
                <div
                  key={job.id}
                  className={`bg-white border rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${
                    job.customerSelectionAlert
                      ? "border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/10"
                      : "border-slate-200"
                  }`}
                >
                  {/* Top Bar of Job Card */}
                  <div>
                    {/* Customer Choice Alert Badge (Interactive Alert to Admin & Karigar) */}
                    {job.customerSelectionAlert && (
                      <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-2.5 mb-3 flex items-center justify-between text-xs animate-pulse">
                        <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                          <Bell className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="truncate">
                            Customer Chose: <strong>{job.selectedOptionName}</strong>
                          </span>
                        </div>
                        <button
                          onClick={() => handleAcknowledgeAlert(job.id)}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] px-2 py-1 rounded-md shadow-xs shrink-0 ml-2"
                        >
                          Acknowledge & Fit
                        </button>
                      </div>
                    )}

                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs font-mono font-bold text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-md">
                          {job.jobNumber}
                        </span>
                        <h3 className="font-bold text-base text-slate-900 mt-1.5 flex items-center gap-1.5">
                          <Smartphone className="w-4 h-4 text-sky-600 shrink-0" />
                          {job.brand} {job.model}
                        </h3>
                        <p className="text-xs text-slate-600 font-medium">
                          {job.customer.name} • <span className="font-mono text-slate-500">{job.customer.phone}</span>
                        </p>
                      </div>

                      {/* Status Badge */}
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                          job.status === "READY"
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                            : job.status === "DELIVERED"
                            ? "bg-slate-100 text-slate-600 border border-slate-200"
                            : job.status === "ESTIMATE_SENT"
                            ? "bg-amber-100 text-amber-800 border border-amber-200"
                            : job.status === "APPROVED"
                            ? "bg-sky-100 text-sky-800 border border-sky-200"
                            : "bg-indigo-100 text-indigo-800 border border-indigo-200"
                        }`}
                      >
                        {job.status.replace("_", " ")}
                      </span>
                    </div>

                    {/* Ground Reality Warnings */}
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {job.isDeadOnArrival && (
                        <span className="text-[10px] bg-red-50 text-red-700 border border-red-200 px-1.5 py-0.5 rounded font-bold">
                          ⚠️ Dead on Arrival
                        </span>
                      )}
                      {job.pinCode && (
                        <span className="text-[10px] bg-slate-100 text-slate-700 border border-slate-200 px-1.5 py-0.5 rounded font-mono font-medium">
                          PIN: {job.pinCode}
                        </span>
                      )}
                      {job.patternCode && (
                        <span className="text-[10px] bg-slate-100 text-sky-700 border border-slate-200 px-1.5 py-0.5 rounded font-mono font-medium">
                          Pattern: {job.patternCode}
                        </span>
                      )}
                    </div>

                    {/* Issue Description */}
                    <p className="text-xs text-slate-700 mt-2.5 bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                      <strong className="text-slate-900">Issue: </strong> {job.reportedIssue}
                    </p>

                    {/* Part & Financials */}
                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-slate-500">Bill: </span>
                        <strong className="text-slate-900 text-sm font-black">₹{totalBill}</strong>
                      </div>

                      {role === "OWNER" && (
                        <div className="text-right">
                          <span className="text-slate-400 text-[11px]">Margin: </span>
                          <strong className="text-emerald-700 font-mono text-xs">+₹{netMargin}</strong>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Operational Action Buttons */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setSelectedStickerJob(job)}
                        className="flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold py-2 px-2 rounded-xl border border-slate-200 transition-colors"
                      >
                        <Printer className="w-3.5 h-3.5 text-sky-600" />
                        Print Tag
                      </button>

                      <a
                        href={`/track/${job.secureToken}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold py-2 px-2 rounded-xl border border-slate-200 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-indigo-600" />
                        Customer View
                      </a>
                    </div>

                    {/* Karigar Workbench & WhatsApp Triggers */}
                    <div className="flex gap-2">
                      {job.status === "INTAKE" && (
                        <button
                          onClick={() => handleOpenDiagnosis(job)}
                          className="flex-1 flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2.5 px-3 rounded-xl transition-all shadow-md shadow-indigo-600/20"
                        >
                          <Wrench className="w-3.5 h-3.5" />
                          Diagnose & Add Part Options
                        </button>
                      )}

                      {job.status === "ESTIMATE_SENT" && (
                        <button
                          onClick={() => handleOpenDiagnosis(job)}
                          className="flex-1 flex items-center justify-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs py-2.5 px-3 rounded-xl transition-all shadow-xs"
                        >
                          <Sliders className="w-3.5 h-3.5" />
                          Edit Part Options
                        </button>
                      )}

                      {job.status === "APPROVED" && (
                        <button
                          onClick={() => handleStatusChange(job.id, "READY")}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 px-3 rounded-xl transition-all shadow-md shadow-emerald-600/20"
                        >
                          Mark Ready & WhatsApp
                        </button>
                      )}

                      {job.status === "IN_PROGRESS" && (
                        <button
                          onClick={() => handleStatusChange(job.id, "READY")}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 px-3 rounded-xl transition-all shadow-md shadow-emerald-600/20"
                        >
                          Mark Ready & WhatsApp
                        </button>
                      )}

                      {job.status === "READY" && (
                        <button
                          onClick={() => handleOpenCheckout(job)}
                          className="flex-1 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs py-2.5 px-3 rounded-xl transition-all shadow-md shadow-sky-600/20"
                        >
                          Settle Bill & Deliver
                        </button>
                      )}

                      {job.status === "DELIVERED" && (
                        <a
                          href={WhatsAppLinkBuilder.googleReviewBooster({
                            customerPhone: job.customer.phone,
                            customerName: job.customer.name,
                            shopName: "Sai Mobiles & Service",
                            deviceModel: `${job.brand} ${job.model}`,
                            jobNumber: job.jobNumber,
                            trackUrl: "",
                            googleReviewUrl: "https://maps.google.com/?q=Sai+Mobiles",
                          })}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 flex items-center justify-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold py-2.5 px-3 rounded-xl transition-colors shadow-xs"
                        >
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          Send 5★ Review WhatsApp
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Karigar Diagnosis & Part Options Builder Modal */}
      {diagnosingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 text-slate-800 shadow-2xl my-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-lg text-slate-900">
                  Bench Diagnosis & Customer Part Choices
                </h3>
              </div>
              <button
                onClick={() => setDiagnosingJob(null)}
                className="text-slate-400 hover:text-slate-700 text-sm px-2 py-1 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                ✕ Close
              </button>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="font-bold text-slate-700">Job:</span>
                <span className="font-mono font-bold text-slate-900">{diagnosingJob.jobNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold text-slate-700">Device:</span>
                <span className="text-slate-900">{diagnosingJob.brand} {diagnosingJob.model}</span>
              </div>
            </div>

            {/* Diagnostic Note Written by Karigar */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Technician Diagnosis (Transform into Customer Tag)
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Inner AMOLED pixel bleeding from bottom impact. Touch grid failed."
                value={diagnosticNote}
                onChange={(e) => setDiagnosticNote(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:bg-white focus:border-indigo-500 focus:outline-hidden"
              />
            </div>

            {/* Part Options Builder */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-slate-700">
                  Customer Selection Options (Choices Presented to Customer)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setEstimateOptions((prev) => [
                      ...prev,
                      {
                        id: `opt_${Date.now()}`,
                        name: "Custom Grade / Part",
                        grade: "FIRST_COPY",
                        price: 1500,
                        warrantyDays: 30,
                        accuracy: "Standard Replacement",
                        description: "Standard part replacement.",
                        isRecommended: false,
                      },
                    ])
                  }
                  className="text-[11px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded-md"
                >
                  + Add Another Choice
                </button>
              </div>

              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {estimateOptions.map((opt, idx) => (
                  <div
                    key={opt.id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={opt.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEstimateOptions((prev) =>
                            prev.map((o, i) => (i === idx ? { ...o, name: val } : o))
                          );
                        }}
                        placeholder="Option Name (e.g. OEM Original)"
                        className="font-bold text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 flex-1 text-slate-900"
                      />

                      <div className="flex items-center gap-1">
                        <span className="font-bold text-slate-500">₹</span>
                        <input
                          type="number"
                          value={opt.price}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setEstimateOptions((prev) =>
                              prev.map((o, i) => (i === idx ? { ...o, price: val } : o))
                            );
                          }}
                          className="font-bold text-xs bg-white border border-slate-200 rounded-lg px-2 py-1.5 w-20 text-slate-900 font-mono"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setEstimateOptions((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-slate-400 hover:text-red-500 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={opt.accuracy}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEstimateOptions((prev) =>
                            prev.map((o, i) => (i === idx ? { ...o, accuracy: val } : o))
                          );
                        }}
                        placeholder="Quality (e.g. 100% Color & Touch)"
                        className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-slate-800"
                      />
                      <div className="flex items-center gap-1 text-slate-600">
                        <span className="text-[11px]">Warranty:</span>
                        <input
                          type="number"
                          value={opt.warrantyDays}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setEstimateOptions((prev) =>
                              prev.map((o, i) => (i === idx ? { ...o, warrantyDays: val } : o))
                            );
                          }}
                          className="text-xs bg-white border border-slate-200 rounded-lg px-2 py-1 w-16 text-slate-900 font-mono"
                        />
                        <span className="text-[11px]">Days</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleSaveDiagnosisAndSend}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-xl text-sm transition-all shadow-md shadow-indigo-600/20"
            >
              <Share2 className="w-4 h-4" />
              Save Diagnosis & Dispatch Estimate to WhatsApp
            </button>
          </div>
        </div>
      )}

      {/* 60-Sec / 15-Sec Intake Modal */}
      {showIntakeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 text-slate-800 shadow-2xl my-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                {isRushMode ? (
                  <Zap className="w-5 h-5 text-amber-500 fill-amber-500" />
                ) : (
                  <Smartphone className="w-5 h-5 text-sky-600" />
                )}
                <h3 className="font-bold text-base text-slate-900">
                  {isRushMode ? "⚡ 15-Second Rush Counter Intake" : "📱 60-Second Counter Terminal Intake"}
                </h3>
              </div>
              <button
                onClick={() => setShowIntakeModal(false)}
                className="text-slate-400 hover:text-slate-700 text-xs px-2 py-1 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                ✕ Close
              </button>
            </div>

            {/* Form Fields */}
            <div className="space-y-3.5">
              {/* Customer Phone & Name */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Customer Mobile *
                  </label>
                  <input
                    type="tel"
                    placeholder="9823144091"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 font-mono focus:border-sky-500 focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    placeholder="Vedant Shinde"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-hidden"
                  />
                </div>
              </div>

              {!isRushMode && (
                <>
                  {/* Brand Quick Chips */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      Brand Selection (1-Tap)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {brands.map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setBrand(b)}
                          className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all ${
                            brand === b
                              ? "bg-sky-600 text-white shadow-xs"
                              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Model */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      Device Model
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. iPhone 13 (128 GB)"
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-hidden"
                    />
                  </div>

                  {/* Condition Checklist Chips */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      Counter Condition Checklist (Tap to toggle)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setChecklist((p) => ({ ...p, frontGlassBroken: !p.frontGlassBroken }))
                        }
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
                          checklist.frontGlassBroken
                            ? "bg-red-50 text-red-700 border border-red-300 font-bold"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                      >
                        Front Glass Broken
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setChecklist((p) => ({ ...p, touchResponding: !p.touchResponding }))
                        }
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
                          checklist.touchResponding
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                      >
                        Touch Responding
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setChecklist((p) => ({ ...p, chargingPortOk: !p.chargingPortOk }))
                        }
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
                          checklist.chargingPortOk
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                      >
                        Charging Port OK
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setChecklist((p) => ({ ...p, bodyDentScratch: !p.bodyDentScratch }))
                        }
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
                          checklist.bodyDentScratch
                            ? "bg-amber-50 text-amber-700 border border-amber-300 font-bold"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                      >
                        Body Dent / Scratches
                      </button>
                    </div>
                  </div>

                  {/* Ground Reality Legal Shields */}
                  <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
                    <label className="flex items-center gap-2 cursor-pointer text-amber-900 font-semibold">
                      <input
                        type="checkbox"
                        checked={isDeadOnArrival}
                        onChange={(e) => setIsDeadOnArrival(e.target.checked)}
                        className="rounded accent-amber-600 w-4 h-4"
                      />
                      <span>⚠️ Device Dead on Arrival (Attach legal waiver)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-slate-700 font-medium">
                      <input
                        type="checkbox"
                        checked={simTrayReturned}
                        onChange={(e) => setSimTrayReturned(e.target.checked)}
                        className="rounded accent-sky-600 w-4 h-4"
                      />
                      <span>📦 SIM card / Tray handed back to customer</span>
                    </label>
                  </div>

                  {/* 3x3 Pattern Lock & PIN */}
                  <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold text-slate-700">
                        Device Lock Credentials
                      </span>
                      <input
                        type="text"
                        placeholder="PIN Code (e.g. 1409)"
                        value={pinCode}
                        onChange={(e) => setPinCode(e.target.value)}
                        className="bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-900 font-mono w-32"
                      />
                    </div>
                    <PatternLock value={patternCode} onChange={setPatternCode} />
                  </div>
                </>
              )}

              {/* Reported Issue */}
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Reported Issue
                </label>
                <input
                  type="text"
                  value={reportedIssue}
                  onChange={(e) => setReportedIssue(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-hidden"
                />
              </div>
            </div>

            {/* Action Submit */}
            <div className="pt-2 border-t border-slate-100 flex gap-2">
              <button
                type="button"
                onClick={handleCreateJob}
                className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-xl text-sm transition-all shadow-md shadow-emerald-600/20"
              >
                <Share2 className="w-4 h-4" />
                Save & Dispatch WhatsApp Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 58mm Thermal Sticker Viewer */}
      {selectedStickerJob && (
        <ThermalSticker
          jobNumber={selectedStickerJob.jobNumber}
          customerName={selectedStickerJob.customer.name}
          customerPhone={selectedStickerJob.customer.phone}
          deviceModel={`${selectedStickerJob.brand} ${selectedStickerJob.model}`}
          pinCode={selectedStickerJob.pinCode}
          patternCode={selectedStickerJob.patternCode}
          reportedIssue={selectedStickerJob.reportedIssue}
          trackUrl={`http://localhost:3000/track/${selectedStickerJob.secureToken}`}
          isDeadOnArrival={selectedStickerJob.isDeadOnArrival}
          onClose={() => setSelectedStickerJob(null)}
        />
      )}

      {/* Checkout & Bill Settlement Modal */}
      {checkoutJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 text-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900">Settle Bill & Print Invoice</h3>
              </div>
              <button
                onClick={() => setCheckoutJob(null)}
                className="text-slate-400 hover:text-slate-700 text-xs px-2 py-1 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                ✕ Close
              </button>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">Job:</span>
                <span className="font-bold text-slate-900">{checkoutJob.jobNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Customer:</span>
                <span className="font-medium">{checkoutJob.customer.name}</span>
              </div>
              <div className="flex justify-between text-base font-black pt-1.5 border-t border-slate-200 text-slate-900">
                <span>Total Due:</span>
                <span>
                  ₹{checkoutJob.items?.reduce((a: number, b: any) => a + b.sellingPrice, 0) || 0}
                </span>
              </div>
            </div>

            {/* Bill Type Toggle (Kacha vs Pakka) */}
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Invoice Format (1-Click Switch)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setInvoiceType("CASH_MEMO")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                    invoiceType === "CASH_MEMO"
                      ? "bg-sky-50 text-sky-800 border-sky-400 shadow-xs"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  Simple Cash Memo (Non-GST)
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceType("GST_TAX_INVOICE")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                    invoiceType === "GST_TAX_INVOICE"
                      ? "bg-emerald-50 text-emerald-800 border-emerald-400 shadow-xs"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  GST Tax Bill (18% Split)
                </button>
              </div>
            </div>

            {/* Payment Method Split */}
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Payment Received Mode
              </label>
              <div className="grid grid-cols-3 gap-2">
                {["UPI", "CASH", "SPLIT"].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPaymentMode(mode as any)}
                    className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                      paymentMode === mode
                        ? "bg-slate-900 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic UPI QR Code */}
            {paymentMode !== "CASH" && checkoutUpiQr && (
              <div className="flex flex-col items-center bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={checkoutUpiQr} alt="UPI QR" className="w-36 h-36" />
                <span className="text-[11px] text-slate-800 font-bold mt-1">
                  Scan to Pay (Exact amount pre-filled)
                </span>
              </div>
            )}

            <button
              onClick={handleSettleCheckout}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl text-sm transition-all shadow-md shadow-emerald-600/20"
            >
              Complete Settle & Handover Device
            </button>
          </div>
        </div>
      )}

      {/* Ledger & Supplier Udhari Modal */}
      {showLedgerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 text-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900">Daily Ledger & Supplier Udhari</h3>
              </div>
              <button
                onClick={() => setShowLedgerModal(false)}
                className="text-slate-400 hover:text-slate-700 text-xs px-2 py-1 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-3">
              {/* Daily Counter Totals */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <span className="text-[11px] font-bold text-slate-500 block">Today's Cash Drawer</span>
                  <span className="text-2xl font-black text-emerald-700">₹3,400</span>
                </div>
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <span className="text-[11px] font-bold text-slate-500 block">Today's UPI Bank</span>
                  <span className="text-2xl font-black text-sky-700">₹6,850</span>
                </div>
              </div>

              {/* Wholesale Supplier Payables (Udhari) */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
                <h4 className="text-xs font-bold text-slate-800">
                  Wholesale Supplier Credit (Udhari)
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center py-1.5 border-b border-slate-200">
                    <div>
                      <span className="font-bold text-slate-900">Raju Bhai Screen Wholesale</span>
                      <span className="text-[10px] text-slate-500 block">Gaffar Market Hub</span>
                    </div>
                    <span className="font-mono font-bold text-red-600">₹5,600 Due</span>
                  </div>
                  <div className="flex justify-between items-center py-1.5">
                    <div>
                      <span className="font-bold text-slate-900">Omkar Spare Parts & Flex</span>
                      <span className="text-[10px] text-slate-500 block">Station Road</span>
                    </div>
                    <span className="font-mono font-bold text-red-600">₹1,450 Due</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
