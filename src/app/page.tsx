"use client";

import React, { useState, useEffect, useRef } from "react";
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
  LayoutGrid,
  List,
  Image as ImageIcon,
  Check,
  ChevronRight,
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
  const [viewMode, setViewMode] = useState<"KANBAN" | "GRID">("KANBAN");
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
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [brand, setBrand] = useState("Apple");
  const [model, setModel] = useState("iPhone 13 (128 GB)");
  const [reportedIssue, setReportedIssue] = useState("Front glass broken, touch dead");
  const [isDeadOnArrival, setIsDeadOnArrival] = useState(false);
  const [simTrayReturned, setSimTrayReturned] = useState(true);
  const [patternCode, setPatternCode] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [intakePhotos, setIntakePhotos] = useState<string[]>([]);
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

  // Auto-focus phone number field when intake opens
  useEffect(() => {
    if (showIntakeModal) {
      setTimeout(() => {
        phoneInputRef.current?.focus();
      }, 100);
    }
  }, [showIntakeModal]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setIntakePhotos((prev) => [...prev, event.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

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
          photos: intakePhotos,
          isRushMode,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setShowIntakeModal(false);
        setIntakePhotos([]);
        loadJobs();

        // Prompt to open WhatsApp or Print Sticker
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

  const brands = ["Apple", "Samsung", "Xiaomi", "Vivo", "Oppo", "OnePlus", "Realme"];

  // Traffic Light Indicator Helper
  const getTrafficStatus = (status: string) => {
    if (status === "INTAKE" || status === "ESTIMATE_SENT") {
      return {
        glowClass: "glow-yellow",
        borderClass: "border-amber-400/90",
        badgeBg: "bg-amber-100 text-amber-900 border border-amber-300",
        label: "🟡 Diagnosing / Estimate",
      };
    }
    if (status === "APPROVED" || status === "IN_PROGRESS") {
      return {
        glowClass: "glow-blue",
        borderClass: "border-sky-500/90",
        badgeBg: "bg-sky-100 text-sky-900 border border-sky-300",
        label: "🔵 In Repair (Workbench)",
      };
    }
    return {
      glowClass: "glow-green",
      borderClass: "border-emerald-500/90",
      badgeBg: "bg-emerald-100 text-emerald-900 border border-emerald-300",
      label: "🟢 Ready for Delivery",
    };
  };

  // Kanban groups
  const intakeJobs = jobs.filter((j) => j.status === "INTAKE" || j.status === "ESTIMATE_SENT");
  const repairJobs = jobs.filter((j) => j.status === "APPROVED" || j.status === "IN_PROGRESS");
  const readyJobs = jobs.filter((j) => j.status === "READY" || j.status === "DELIVERED");

  const renderJobCard = (job: any) => {
    const traffic = getTrafficStatus(job.status);
    const totalBill =
      job.items?.reduce((acc: number, i: any) => acc + i.sellingPrice, 0) || 0;
    const totalCost =
      job.items?.reduce((acc: number, i: any) => acc + (i.costPrice || 0), 0) || 0;
    const netMargin = totalBill - totalCost;

    return (
      <div
        key={job.id}
        className={`glass-card rounded-2xl p-4 sm:p-5 space-y-3.5 transition-all flex flex-col justify-between border-2 ${traffic.borderClass} ${
          traffic.glowClass
        } ${job.customerSelectionAlert ? "ring-4 ring-emerald-400/40" : ""}`}
      >
        {/* Top Bar of Job Card */}
        <div>
          {/* Customer Choice Alert Banner */}
          {job.customerSelectionAlert && (
            <div className="bg-emerald-50 border border-emerald-400 rounded-xl p-2.5 mb-3 flex items-center justify-between text-xs animate-bounce shadow-sm">
              <div className="flex items-center gap-1.5 text-emerald-950 font-black">
                <Bell className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="truncate">
                  Customer Chose: <strong>{job.selectedOptionName}</strong>
                </span>
              </div>
              <button
                onClick={() => handleAcknowledgeAlert(job.id)}
                className="bg-emerald-700 hover:bg-emerald-600 text-white font-black text-[11px] px-2.5 py-1 rounded-md shadow-xs shrink-0 ml-2"
              >
                Acknowledge & Fit
              </button>
            </div>
          )}

          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-mono font-black text-slate-900 bg-slate-100 border border-slate-300 px-2 py-0.5 rounded-md">
                {job.jobNumber}
              </span>
              <h3 className="font-black text-base text-slate-900 mt-1.5 flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-sky-600 shrink-0" />
                {job.brand} {job.model}
              </h3>
              <p className="text-xs text-slate-600 font-bold mt-0.5">
                {job.customer.name} • <span className="font-mono text-slate-800">{job.customer.phone}</span>
              </p>
            </div>

            {/* Traffic Light Status Badge */}
            <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider ${traffic.badgeBg}`}>
              {job.status.replace("_", " ")}
            </span>
          </div>

          {/* Badges: Dead Phone, Passcode, Pattern */}
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {job.isDeadOnArrival && (
              <span className="text-[10px] bg-red-100 text-red-900 border border-red-300 px-2 py-0.5 rounded-md font-black">
                ⚠️ Dead on Arrival Waiver
              </span>
            )}
            {job.pinCode && (
              <span className="text-[10px] bg-slate-100 text-slate-900 border border-slate-300 px-2 py-0.5 rounded font-mono font-black">
                PIN: {job.pinCode}
              </span>
            )}
            {job.patternCode && (
              <span className="text-[10px] bg-sky-100 text-sky-900 border border-sky-300 px-2 py-0.5 rounded font-mono font-black">
                Pattern: {job.patternCode}
              </span>
            )}
          </div>

          {/* Issue Description */}
          <p className="text-xs text-slate-800 font-medium mt-2.5 bg-slate-100/70 p-2.5 rounded-xl border border-slate-200">
            <strong className="text-slate-900 font-black">Issue: </strong> {job.reportedIssue}
          </p>

          {/* Part & Financials */}
          <div className="mt-3 pt-2.5 border-t border-slate-200 flex items-center justify-between text-xs">
            <div>
              <span className="text-slate-500 font-bold">Total Bill: </span>
              <strong className="text-slate-900 text-base font-black">₹{totalBill}</strong>
            </div>

            {role === "OWNER" && (
              <div className="text-right">
                <span className="text-slate-400 text-[11px] font-bold">Margin: </span>
                <strong className="text-emerald-700 font-mono font-black text-xs">+₹{netMargin}</strong>
              </div>
            )}
          </div>
        </div>

        {/* Operational Action Buttons */}
        <div className="space-y-2 pt-2.5 border-t border-slate-200">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setSelectedStickerJob(job)}
              className="flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 text-slate-900 text-xs font-black py-2 px-2 rounded-xl border border-slate-300 transition-colors shadow-xs"
            >
              <Printer className="w-3.5 h-3.5 text-sky-600" />
              Print Tag
            </button>

            <a
              href={`/track/${job.secureToken}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 text-slate-900 text-xs font-black py-2 px-2 rounded-xl border border-slate-300 transition-colors shadow-xs"
            >
              <ExternalLink className="w-3.5 h-3.5 text-indigo-600" />
              Live Tracker
            </a>
          </div>

          {/* Karigar Actions & WhatsApp Triggers */}
          <div className="flex gap-2">
            {job.status === "INTAKE" && (
              <button
                onClick={() => handleOpenDiagnosis(job)}
                className="flex-1 flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs py-2.5 px-3 rounded-xl transition-all shadow-md shadow-indigo-600/25"
              >
                <Wrench className="w-3.5 h-3.5" />
                Diagnose & Add Part Options
              </button>
            )}

            {job.status === "ESTIMATE_SENT" && (
              <button
                onClick={() => handleOpenDiagnosis(job)}
                className="flex-1 flex items-center justify-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs py-2.5 px-3 rounded-xl transition-all shadow-md shadow-amber-400/25"
              >
                <Sliders className="w-3.5 h-3.5" />
                Edit Part Options
              </button>
            )}

            {(job.status === "APPROVED" || job.status === "IN_PROGRESS") && (
              <button
                onClick={() => handleStatusChange(job.id, "READY")}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs py-2.5 px-3 rounded-xl transition-all shadow-md shadow-emerald-600/25"
              >
                Mark Ready & WhatsApp
              </button>
            )}

            {job.status === "READY" && (
              <button
                onClick={() => handleOpenCheckout(job)}
                className="flex-1 bg-sky-600 hover:bg-sky-500 text-white font-black text-xs py-2.5 px-3 rounded-xl transition-all shadow-md shadow-sky-600/25"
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
                className="flex-1 flex items-center justify-center gap-1.5 bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 text-xs font-black py-2.5 px-3 rounded-xl transition-colors shadow-xs"
              >
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
                Send 5★ Review WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen text-slate-900 flex flex-col font-sans selection:bg-sky-200">
      {/* Top Navbar: Frosted White Glass Panel */}
      <header className="glass-panel sticky top-0 z-40 px-4 py-3 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-sky-600 via-indigo-600 to-blue-700 flex items-center justify-center shadow-lg shadow-sky-600/25">
              <Store className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-black text-xl tracking-tight text-slate-900">DUKANDESK</h1>
                <span className="text-[10px] bg-sky-100 text-sky-900 border border-sky-300 font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Terminal #01
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-500">Sai Mobiles & Service • Lamington Road</p>
            </div>
          </div>

          {/* Quick Controls */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Role Switcher */}
            <div className="bg-slate-200/70 p-1 rounded-xl flex items-center text-xs font-bold shadow-inner">
              <button
                onClick={() => setRole("OWNER")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  role === "OWNER"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Owner View
              </button>
              <button
                onClick={() => setRole("TECHNICIAN")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  role === "TECHNICIAN"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Karigar View
              </button>
            </div>

            {/* View Switcher (Kanban vs Grid) */}
            <div className="bg-slate-200/70 p-1 rounded-xl flex items-center text-xs shadow-inner">
              <button
                onClick={() => setViewMode("KANBAN")}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === "KANBAN" ? "bg-white text-sky-700 shadow-xs" : "text-slate-500"
                }`}
                title="Kanban Board View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("GRID")}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === "GRID" ? "bg-white text-sky-700 shadow-xs" : "text-slate-500"
                }`}
                title="List Grid View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            {role === "OWNER" && (
              <button
                onClick={() => setShowLedgerModal(true)}
                className="flex items-center gap-1.5 text-xs font-bold bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 px-3 py-2 rounded-xl transition-all shadow-xs"
              >
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                Ledger & Udhari
              </button>
            )}

            <button
              onClick={() => {
                setIsRushMode(true);
                setShowIntakeModal(true);
              }}
              className="flex items-center gap-1.5 text-xs font-black bg-amber-400 hover:bg-amber-300 text-slate-950 px-3.5 py-2 rounded-xl shadow-md transition-all active:scale-95"
            >
              <Zap className="w-4 h-4 fill-slate-950" />
              15s Rush
            </button>
          </div>
        </div>
      </header>

      {/* Hero Action Bar: Massive Unmissable "New Intake" Button */}
      <section className="max-w-7xl mx-auto w-full px-4 pt-4">
        <div className="glass-panel rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border border-white/80 shadow-md">
          <div className="space-y-0.5">
            <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Wrench className="w-5 h-5 text-sky-600" />
              Repair Workbench & Counter Intake
            </h2>
            <p className="text-xs font-medium text-slate-600">
              One-click device intake with instant photo logging, lock pattern capture, and WhatsApp sync.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Search Box */}
            <div className="relative flex-1 md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search Phone, Job #, or Name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-sky-500 shadow-inner"
              />
            </div>

            {/* Massive Unmissable New Intake Button */}
            <button
              onClick={() => {
                setIsRushMode(false);
                setShowIntakeModal(true);
              }}
              className="flex items-center justify-center gap-2.5 bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white font-black text-sm px-6 py-2.5 rounded-xl shadow-lg shadow-sky-600/30 transition-all active:scale-95 shrink-0"
            >
              <Plus className="w-5 h-5 stroke-[3]" />
              NEW INTAKE TICKET
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Area: Kanban Board / Grid */}
      <main className="max-w-7xl mx-auto w-full p-4 space-y-5 flex-1">
        {loading ? (
          <div className="text-center py-24 text-slate-500 text-sm">
            <div className="w-9 h-9 border-3 border-sky-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            Loading workbench tickets...
          </div>
        ) : jobs.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center max-w-md mx-auto space-y-4 my-8">
            <Smartphone className="w-14 h-14 text-slate-400 mx-auto" />
            <h3 className="text-lg font-black text-slate-900">No Tickets on the Workbench</h3>
            <p className="text-xs font-medium text-slate-600">
              Tap the <strong>NEW INTAKE TICKET</strong> button above to accept a gadget at the counter.
            </p>
          </div>
        ) : viewMode === "KANBAN" ? (
          /* Kanban Board View with Traffic Light Pillars */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
            {/* Column 1: Diagnosing / Estimate (Yellow Traffic Glow) */}
            <div className="space-y-3.5">
              <div className="glass-panel p-3.5 rounded-2xl flex items-center justify-between border-l-4 border-l-amber-500">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-amber-500 animate-ping"></span>
                  <h3 className="font-black text-sm text-slate-900 uppercase tracking-wider">
                    🟡 Diagnosing & Estimates
                  </h3>
                </div>
                <span className="text-xs font-black bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                  {intakeJobs.length}
                </span>
              </div>

              <div className="space-y-4">
                {intakeJobs.map((job) => renderJobCard(job))}
                {intakeJobs.length === 0 && (
                  <div className="text-center py-8 text-xs font-bold text-slate-400 border border-dashed border-slate-300 rounded-2xl bg-white/40">
                    No tickets awaiting diagnosis
                  </div>
                )}
              </div>
            </div>

            {/* Column 2: In Repair / Workbench (Blue Traffic Glow) */}
            <div className="space-y-3.5">
              <div className="glass-panel p-3.5 rounded-2xl flex items-center justify-between border-l-4 border-l-sky-500">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-sky-500"></span>
                  <h3 className="font-black text-sm text-slate-900 uppercase tracking-wider">
                    🔵 In Repair (Workbench)
                  </h3>
                </div>
                <span className="text-xs font-black bg-sky-100 text-sky-900 px-2.5 py-0.5 rounded-full">
                  {repairJobs.length}
                </span>
              </div>

              <div className="space-y-4">
                {repairJobs.map((job) => renderJobCard(job))}
                {repairJobs.length === 0 && (
                  <div className="text-center py-8 text-xs font-bold text-slate-400 border border-dashed border-slate-300 rounded-2xl bg-white/40">
                    No tickets currently on workbench
                  </div>
                )}
              </div>
            </div>

            {/* Column 3: Ready for Delivery (Green Traffic Glow) */}
            <div className="space-y-3.5">
              <div className="glass-panel p-3.5 rounded-2xl flex items-center justify-between border-l-4 border-l-emerald-500">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                  <h3 className="font-black text-sm text-slate-900 uppercase tracking-wider">
                    🟢 Ready for Pickup
                  </h3>
                </div>
                <span className="text-xs font-black bg-emerald-100 text-emerald-900 px-2.5 py-0.5 rounded-full">
                  {readyJobs.length}
                </span>
              </div>

              <div className="space-y-4">
                {readyJobs.map((job) => renderJobCard(job))}
                {readyJobs.length === 0 && (
                  <div className="text-center py-8 text-xs font-bold text-slate-400 border border-dashed border-slate-300 rounded-2xl bg-white/40">
                    No tickets awaiting pickup
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Grid View */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {jobs.map((job) => renderJobCard(job))}
          </div>
        )}
      </main>

      {/* 60-Sec / 15-Sec Intake Modal with Frictionless Photo Zone & AutoFocus */}
      {showIntakeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-md overflow-y-auto">
          <div className="glass-panel border-2 border-slate-200 rounded-3xl max-w-xl w-full p-6 text-slate-900 shadow-2xl my-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                {isRushMode ? (
                  <Zap className="w-5 h-5 text-amber-500 fill-amber-500" />
                ) : (
                  <Smartphone className="w-5 h-5 text-sky-600" />
                )}
                <h3 className="font-black text-lg text-slate-900">
                  {isRushMode ? "⚡ 15-Second Rush Counter Intake" : "📱 60-Second Counter Terminal Intake"}
                </h3>
              </div>
              <button
                onClick={() => setShowIntakeModal(false)}
                className="text-slate-400 hover:text-slate-700 text-xs px-2.5 py-1 bg-slate-100 rounded-lg hover:bg-slate-200 font-bold"
              >
                ✕ Close
              </button>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              {/* Customer Phone (with autoFocus) & Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-black text-slate-900 block mb-1">
                    Customer Mobile Number *
                  </label>
                  <input
                    ref={phoneInputRef}
                    type="tel"
                    placeholder="9823144091"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 font-mono font-bold focus:border-sky-600 focus:outline-hidden shadow-inner"
                  />
                  <span className="text-[10px] text-slate-500 font-semibold mt-0.5 block">
                    Drives WhatsApp ticket & digital warranty passbook
                  </span>
                </div>
                <div>
                  <label className="text-xs font-black text-slate-900 block mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Vedant Shinde"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 font-bold focus:border-sky-600 focus:outline-hidden shadow-inner"
                  />
                </div>
              </div>

              {!isRushMode && (
                <>
                  {/* Brand Quick Chips */}
                  <div>
                    <label className="text-xs font-black text-slate-900 block mb-1">
                      Brand Selection (1-Tap)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {brands.map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setBrand(b)}
                          className={`text-xs px-3 py-1.5 rounded-xl font-black transition-all ${
                            brand === b
                              ? "bg-sky-600 text-white shadow-sm"
                              : "bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200"
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Device Model */}
                  <div>
                    <label className="text-xs font-black text-slate-900 block mb-1">
                      Device Model
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. iPhone 13 (128 GB)"
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 font-bold focus:border-sky-600 focus:outline-hidden shadow-inner"
                    />
                  </div>

                  {/* Frictionless Photo Logging: Large Tap / Camera Capture Zone */}
                  <div>
                    <label className="text-xs font-black text-slate-900 block mb-1">
                      Intake Photo Proof (Tap with broken phone in hand)
                    </label>
                    <label className="border-2 border-dashed border-sky-400 hover:border-sky-600 bg-sky-50/60 hover:bg-sky-50/90 rounded-2xl p-4 flex flex-col items-center justify-center cursor-pointer transition-all shadow-xs">
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        multiple
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                      <Camera className="w-8 h-8 text-sky-600 mb-1 animate-pulse" />
                      <span className="font-black text-xs text-slate-900">
                        Tap to Snap Proof Photo / Upload
                      </span>
                      <span className="text-[10px] text-slate-500 font-semibold mt-0.5">
                        Instantly launches camera on tablet/phone • Watermark timestamped
                      </span>
                    </label>

                    {/* Photo Previews */}
                    {intakePhotos.length > 0 && (
                      <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
                        {intakePhotos.map((img, i) => (
                          <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden border-2 border-sky-400 shrink-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={img} alt="Damage Proof" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => setIntakePhotos((prev) => prev.filter((_, idx) => idx !== i))}
                              className="absolute top-0 right-0 bg-red-600 text-white rounded-bl text-[10px] px-1 font-bold"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Condition Checklist Chips */}
                  <div>
                    <label className="text-xs font-black text-slate-900 block mb-1">
                      Counter Condition Checklist (Tap to toggle)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setChecklist((p) => ({ ...p, frontGlassBroken: !p.frontGlassBroken }))
                        }
                        className={`text-xs px-3 py-1.5 rounded-xl font-bold transition-all ${
                          checklist.frontGlassBroken
                            ? "bg-red-100 text-red-900 border border-red-300 font-black shadow-xs"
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
                        className={`text-xs px-3 py-1.5 rounded-xl font-bold transition-all ${
                          checklist.touchResponding
                            ? "bg-emerald-100 text-emerald-900 border border-emerald-300 font-black shadow-xs"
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
                        className={`text-xs px-3 py-1.5 rounded-xl font-bold transition-all ${
                          checklist.chargingPortOk
                            ? "bg-emerald-100 text-emerald-900 border border-emerald-300 font-black shadow-xs"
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
                        className={`text-xs px-3 py-1.5 rounded-xl font-bold transition-all ${
                          checklist.bodyDentScratch
                            ? "bg-amber-100 text-amber-900 border border-amber-300 font-black shadow-xs"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                      >
                        Body Dent / Scratches
                      </button>
                    </div>
                  </div>

                  {/* Ground Reality Legal Shields */}
                  <div className="space-y-2 bg-slate-100/70 p-3 rounded-2xl border border-slate-200 text-xs">
                    <label className="flex items-center gap-2 cursor-pointer text-amber-950 font-black">
                      <input
                        type="checkbox"
                        checked={isDeadOnArrival}
                        onChange={(e) => setIsDeadOnArrival(e.target.checked)}
                        className="rounded accent-amber-600 w-4 h-4"
                      />
                      <span>⚠️ Device Dead on Arrival (Attach legal waiver)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-slate-800 font-bold">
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
                  <div className="border border-slate-200 rounded-2xl p-3 bg-white shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-black text-slate-900">
                        Device Lock Credentials
                      </span>
                      <input
                        type="text"
                        placeholder="PIN (e.g. 1409)"
                        value={pinCode}
                        onChange={(e) => setPinCode(e.target.value)}
                        className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-900 font-mono font-bold w-32"
                      />
                    </div>
                    <PatternLock value={patternCode} onChange={setPatternCode} />
                  </div>
                </>
              )}

              {/* Reported Issue */}
              <div>
                <label className="text-xs font-black text-slate-900 block mb-1">
                  Reported Issue
                </label>
                <input
                  type="text"
                  value={reportedIssue}
                  onChange={(e) => setReportedIssue(e.target.value)}
                  className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 font-bold focus:border-sky-600 focus:outline-hidden shadow-inner"
                />
              </div>
            </div>

            {/* Action Submit */}
            <div className="pt-2 border-t border-slate-200 flex gap-2">
              <button
                type="button"
                onClick={handleCreateJob}
                className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3.5 px-4 rounded-xl text-sm transition-all shadow-md shadow-emerald-600/30"
              >
                <Share2 className="w-4 h-4" />
                Save & Dispatch WhatsApp Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Karigar Diagnosis & Part Options Builder Modal */}
      {diagnosingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-md overflow-y-auto">
          <div className="glass-panel border-2 border-slate-200 rounded-3xl max-w-xl w-full p-6 text-slate-900 shadow-2xl my-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-indigo-600" />
                <h3 className="font-black text-lg text-slate-900">
                  Bench Diagnosis & Customer Part Choices
                </h3>
              </div>
              <button
                onClick={() => setDiagnosingJob(null)}
                className="text-slate-400 hover:text-slate-700 text-xs px-2.5 py-1 bg-slate-100 rounded-lg hover:bg-slate-200 font-bold"
              >
                ✕ Close
              </button>
            </div>

            <div className="bg-slate-100 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="font-bold text-slate-700">Job:</span>
                <span className="font-mono font-black text-slate-900">{diagnosingJob.jobNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold text-slate-700">Device:</span>
                <span className="font-bold text-slate-900">{diagnosingJob.brand} {diagnosingJob.model}</span>
              </div>
            </div>

            {/* Diagnostic Note Written by Karigar */}
            <div>
              <label className="text-xs font-black text-slate-900 block mb-1">
                Technician Diagnosis (Transforms into Customer Tag)
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Inner AMOLED pixel bleeding from bottom impact. Touch grid failed."
                value={diagnosticNote}
                onChange={(e) => setDiagnosticNote(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl p-3 text-xs font-bold text-slate-900 focus:border-indigo-600 focus:outline-hidden shadow-inner"
              />
            </div>

            {/* Part Options Builder */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-black text-slate-900">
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
                  className="text-[11px] font-black text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg"
                >
                  + Add Another Choice
                </button>
              </div>

              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {estimateOptions.map((opt, idx) => (
                  <div
                    key={opt.id}
                    className="p-3 bg-white border-2 border-slate-200 rounded-xl space-y-2 text-xs shadow-xs"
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
                        className="font-black text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 flex-1 text-slate-900"
                      />

                      <div className="flex items-center gap-1">
                        <span className="font-black text-slate-700">₹</span>
                        <input
                          type="number"
                          value={opt.price}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setEstimateOptions((prev) =>
                              prev.map((o, i) => (i === idx ? { ...o, price: val } : o))
                            );
                          }}
                          className="font-black text-xs bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 w-20 text-slate-900 font-mono"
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
                        className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1 text-slate-800 font-bold"
                      />
                      <div className="flex items-center gap-1 text-slate-700 font-bold">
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
                          className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 w-16 text-slate-900 font-mono font-black"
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
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-black py-3.5 px-4 rounded-xl text-sm transition-all shadow-md shadow-indigo-600/30"
            >
              <Share2 className="w-4 h-4" />
              Save Diagnosis & Dispatch Estimate to WhatsApp
            </button>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-md">
          <div className="glass-panel border-2 border-slate-200 rounded-3xl max-w-md w-full p-6 text-slate-900 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-600" />
                <h3 className="font-black text-slate-900">Settle Bill & Print Invoice</h3>
              </div>
              <button
                onClick={() => setCheckoutJob(null)}
                className="text-slate-400 hover:text-slate-700 text-xs px-2.5 py-1 bg-slate-100 rounded-lg hover:bg-slate-200 font-bold"
              >
                ✕ Close
              </button>
            </div>

            <div className="bg-slate-100 p-3.5 rounded-2xl border border-slate-200 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-bold text-slate-600">Job:</span>
                <span className="font-mono font-black text-slate-900">{checkoutJob.jobNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold text-slate-600">Customer:</span>
                <span className="font-bold text-slate-900">{checkoutJob.customer.name}</span>
              </div>
              <div className="flex justify-between text-base font-black pt-2 border-t border-slate-300 text-slate-900">
                <span>Total Due:</span>
                <span>
                  ₹{checkoutJob.items?.reduce((a: number, b: any) => a + b.sellingPrice, 0) || 0}
                </span>
              </div>
            </div>

            {/* Bill Type Toggle (Kacha vs Pakka) */}
            <div>
              <label className="text-xs font-black text-slate-900 block mb-1">
                Invoice Format (1-Click Switch)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setInvoiceType("CASH_MEMO")}
                  className={`py-2 px-3 rounded-xl text-xs font-black border-2 transition-all ${
                    invoiceType === "CASH_MEMO"
                      ? "bg-sky-50 text-sky-900 border-sky-500 shadow-sm"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  Simple Cash Memo (Non-GST)
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceType("GST_TAX_INVOICE")}
                  className={`py-2 px-3 rounded-xl text-xs font-black border-2 transition-all ${
                    invoiceType === "GST_TAX_INVOICE"
                      ? "bg-emerald-50 text-emerald-900 border-emerald-500 shadow-sm"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  GST Tax Bill (18% Split)
                </button>
              </div>
            </div>

            {/* Payment Method Split */}
            <div>
              <label className="text-xs font-black text-slate-900 block mb-1">
                Payment Received Mode
              </label>
              <div className="grid grid-cols-3 gap-2">
                {["UPI", "CASH", "SPLIT"].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPaymentMode(mode as any)}
                    className={`py-2 rounded-xl text-xs font-black border transition-all ${
                      paymentMode === mode
                        ? "bg-slate-900 text-white shadow-sm"
                        : "bg-white text-slate-600 border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic UPI QR Code */}
            {paymentMode !== "CASH" && checkoutUpiQr && (
              <div className="flex flex-col items-center bg-white border border-slate-200 p-3 rounded-xl shadow-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={checkoutUpiQr} alt="UPI QR" className="w-36 h-36" />
                <span className="text-xs font-black text-slate-900 mt-1">
                  Scan to Pay (Exact amount pre-filled)
                </span>
              </div>
            )}

            <button
              onClick={handleSettleCheckout}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3.5 rounded-xl text-sm transition-all shadow-md shadow-emerald-600/30"
            >
              Complete Settle & Handover Device
            </button>
          </div>
        </div>
      )}

      {/* Ledger & Supplier Udhari Modal */}
      {showLedgerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-md">
          <div className="glass-panel border-2 border-slate-200 rounded-3xl max-w-md w-full p-6 text-slate-900 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                <h3 className="font-black text-slate-900">Daily Ledger & Supplier Udhari</h3>
              </div>
              <button
                onClick={() => setShowLedgerModal(false)}
                className="text-slate-400 hover:text-slate-700 text-xs px-2.5 py-1 bg-slate-100 rounded-lg hover:bg-slate-200 font-bold"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-3">
              {/* Daily Counter Totals */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-slate-100 p-3.5 rounded-2xl border border-slate-200">
                  <span className="text-xs font-bold text-slate-500 block">Today's Cash Drawer</span>
                  <span className="text-2xl font-black text-emerald-700">₹3,400</span>
                </div>
                <div className="bg-slate-100 p-3.5 rounded-2xl border border-slate-200">
                  <span className="text-xs font-bold text-slate-500 block">Today's UPI Bank</span>
                  <span className="text-2xl font-black text-sky-700">₹6,850</span>
                </div>
              </div>

              {/* Wholesale Supplier Payables (Udhari) */}
              <div className="bg-slate-100 p-3.5 rounded-2xl border border-slate-200 space-y-2">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide">
                  Wholesale Supplier Credit (Udhari)
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center py-1.5 border-b border-slate-200">
                    <div>
                      <span className="font-bold text-slate-900">Raju Bhai Screen Wholesale</span>
                      <span className="text-[10px] text-slate-500 block font-medium">Gaffar Market Hub</span>
                    </div>
                    <span className="font-mono font-black text-red-600">₹5,600 Due</span>
                  </div>
                  <div className="flex justify-between items-center py-1.5">
                    <div>
                      <span className="font-bold text-slate-900">Omkar Spare Parts & Flex</span>
                      <span className="text-[10px] text-slate-500 block font-medium">Station Road</span>
                    </div>
                    <span className="font-mono font-black text-red-600">₹1,450 Due</span>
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
