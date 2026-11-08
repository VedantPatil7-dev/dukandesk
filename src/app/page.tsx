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
} from "lucide-react";
import { PatternLock } from "@/components/PatternLock";
import { ThermalSticker } from "@/components/ThermalSticker";
import { WhatsAppLinkBuilder } from "@/lib/whatsapp";
import { generateUpiQrDataUrl } from "@/lib/upi";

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
    const total = job.items?.reduce((acc: number, item: any) => acc + item.sellingPrice, 0) || 0;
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
    const subtotal = checkoutJob.items?.reduce((acc: number, i: any) => acc + i.sellingPrice, 0) || 0;

    try {
      const res = await fetch(`/api/jobs/${checkoutJob.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceData: {
            subtotal,
            invoiceType,
            paymentMode,
            cashPaid: paymentMode === "CASH" ? subtotal : paymentMode === "SPLIT" ? cashAmount : 0,
            upiPaid: paymentMode === "UPI" ? subtotal : paymentMode === "SPLIT" ? upiAmount : 0,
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
  const commonIssues = [
    "Front glass broken, touch dead",
    "Battery draining fast / puffed",
    "Not charging / pin loose",
    "Water damage / no boot",
    "Mic / Speaker not working",
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-3 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/30">
              <Store className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-black text-lg tracking-tight text-white">DUKANDESK</h1>
                <span className="text-[10px] bg-sky-500/10 text-sky-400 border border-sky-500/30 font-bold px-2 py-0.5 rounded-full uppercase">
                  Terminal #01
                </span>
              </div>
              <p className="text-xs text-slate-400">Sai Mobiles & Service • Lamington Road</p>
            </div>
          </div>

          {/* Role Pill & Quick Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Role Switcher */}
            <div className="bg-slate-800/80 p-0.5 rounded-xl border border-slate-700/60 flex items-center text-xs">
              <button
                onClick={() => setRole("OWNER")}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  role === "OWNER"
                    ? "bg-sky-500 text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Owner View (Full Margins)
              </button>
              <button
                onClick={() => setRole("TECHNICIAN")}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  role === "TECHNICIAN"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Karigar View (Workbench)
              </button>
            </div>

            {role === "OWNER" && (
              <button
                onClick={() => setShowLedgerModal(true)}
                className="flex items-center gap-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-xl transition-colors"
              >
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                Ledger & Udhari
              </button>
            )}

            <button
              onClick={() => {
                setIsRushMode(true);
                setShowIntakeModal(true);
              }}
              className="flex items-center gap-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-black px-3 py-1.5 rounded-xl shadow-md transition-all active:scale-95"
            >
              <Zap className="w-3.5 h-3.5 fill-black" />
              15s Rush Intake
            </button>

            <button
              onClick={() => {
                setIsRushMode(false);
                setShowIntakeModal(true);
              }}
              className="flex items-center gap-1.5 text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white px-3.5 py-1.5 rounded-xl shadow-lg shadow-sky-600/30 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              + 60s Intake
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto w-full p-4 space-y-4 flex-1">
        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-3 rounded-2xl shadow-sm">
          {/* Status Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto text-xs pb-1 sm:pb-0">
            {["ALL", "INTAKE", "ESTIMATE_SENT", "IN_PROGRESS", "READY", "DELIVERED"].map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                  statusFilter === tab
                    ? "bg-slate-800 text-sky-400 border border-sky-500/30 shadow-xs"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tab.replace("_", " ")}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[260px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search Phone, Job #, or Customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-sky-500"
            />
          </div>
        </div>

        {/* Jobs Grid */}
        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">
            <div className="w-8 h-8 border-3 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            Loading counter records...
          </div>
        ) : jobs.length === 0 ? (
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-12 text-center max-w-md mx-auto space-y-3">
            <Smartphone className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-base font-bold text-white">No Active Jobs Found</h3>
            <p className="text-xs text-slate-400">
              Tap the <strong>+ 60s Intake</strong> or <strong>15s Rush Intake</strong> button above to accept a walk-in gadget.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.map((job) => {
              const totalBill = job.items?.reduce((acc: number, i: any) => acc + i.sellingPrice, 0) || 0;
              const totalCost = job.items?.reduce((acc: number, i: any) => acc + (i.costPrice || 0), 0) || 0;
              const netMargin = totalBill - totalCost;

              return (
                <div
                  key={job.id}
                  className="bg-slate-900 border border-slate-800 hover:border-slate-700/80 rounded-2xl p-4 space-y-3 shadow-md transition-all flex flex-col justify-between"
                >
                  {/* Top Bar of Job Card */}
                  <div>
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs font-mono font-black text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20">
                          {job.jobNumber}
                        </span>
                        <h3 className="font-bold text-base text-white mt-1 flex items-center gap-1.5">
                          <Smartphone className="w-4 h-4 text-sky-400 shrink-0" />
                          {job.brand} {job.model}
                        </h3>
                        <p className="text-xs text-slate-300">
                          {job.customer.name} • <span className="font-mono text-slate-400">{job.customer.phone}</span>
                        </p>
                      </div>

                      {/* Status Badge */}
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                          job.status === "READY"
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 animate-pulse"
                            : job.status === "DELIVERED"
                            ? "bg-slate-800 text-slate-400 border border-slate-700"
                            : job.status === "ESTIMATE_SENT"
                            ? "bg-amber-500/20 text-amber-400 border border-amber-500/40"
                            : "bg-indigo-500/20 text-indigo-400 border border-indigo-500/40"
                        }`}
                      >
                        {job.status.replace("_", " ")}
                      </span>
                    </div>

                    {/* Ground Reality Warnings */}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {job.isDeadOnArrival && (
                        <span className="text-[10px] bg-red-950/60 text-red-300 border border-red-800 px-1.5 py-0.5 rounded font-bold">
                          ⚠️ Dead on Arrival
                        </span>
                      )}
                      {job.pinCode && (
                        <span className="text-[10px] bg-slate-800 text-amber-300 border border-slate-700 px-1.5 py-0.5 rounded font-mono">
                          PIN: {job.pinCode}
                        </span>
                      )}
                      {job.patternCode && (
                        <span className="text-[10px] bg-slate-800 text-sky-300 border border-slate-700 px-1.5 py-0.5 rounded font-mono">
                          Pattern: {job.patternCode}
                        </span>
                      )}
                    </div>

                    {/* Issue Description */}
                    <p className="text-xs text-slate-300 mt-2 bg-slate-950/50 p-2 rounded-xl border border-slate-800/80">
                      <strong className="text-slate-400">Issue: </strong> {job.reportedIssue}
                    </p>

                    {/* Part & Financials */}
                    <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-slate-400">Bill: </span>
                        <strong className="text-white text-sm">₹{totalBill}</strong>
                      </div>

                      {role === "OWNER" && (
                        <div className="text-right">
                          <span className="text-slate-500 text-[11px]">Margin: </span>
                          <strong className="text-emerald-400 font-mono text-xs">+₹{netMargin}</strong>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Operational Action Buttons */}
                  <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => setSelectedStickerJob(job)}
                        className="flex items-center justify-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold py-1.5 px-2 rounded-lg border border-slate-700 transition-colors"
                      >
                        <Printer className="w-3.5 h-3.5 text-sky-400" />
                        Print Tag
                      </button>

                      <a
                        href={`/track/${job.secureToken}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold py-1.5 px-2 rounded-lg border border-slate-700 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
                        Live Card
                      </a>
                    </div>

                    {/* WhatsApp Update Link Triggers */}
                    <div className="flex gap-1.5">
                      {job.status === "INTAKE" && (
                        <button
                          onClick={() => handleStatusChange(job.id, "ESTIMATE_SENT")}
                          className="flex-1 bg-amber-600 hover:bg-amber-500 text-black font-bold text-xs py-2 px-2 rounded-xl transition-all shadow-md"
                        >
                          Send WhatsApp Estimate
                        </button>
                      )}

                      {job.status === "ESTIMATE_SENT" && (
                        <button
                          onClick={() => handleStatusChange(job.id, "READY")}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 px-2 rounded-xl transition-all shadow-md"
                        >
                          Mark Ready & WhatsApp
                        </button>
                      )}

                      {job.status === "READY" && (
                        <button
                          onClick={() => handleOpenCheckout(job)}
                          className="flex-1 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs py-2 px-2 rounded-xl transition-all shadow-md"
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
                          className="flex-1 flex items-center justify-center gap-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold py-2 px-2 rounded-xl transition-colors"
                        >
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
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

      {/* 60-Sec / 15-Sec Intake Modal */}
      {showIntakeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-5 text-slate-100 shadow-2xl my-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                {isRushMode ? (
                  <Zap className="w-5 h-5 text-amber-400 fill-amber-400" />
                ) : (
                  <Smartphone className="w-5 h-5 text-sky-400" />
                )}
                <h3 className="font-bold text-base text-white">
                  {isRushMode ? "⚡ 15-Second Rush Counter Intake" : "📱 60-Second Counter Terminal Intake"}
                </h3>
              </div>
              <button
                onClick={() => setShowIntakeModal(false)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1 bg-slate-800 rounded"
              >
                ✕ Close
              </button>
            </div>

            {/* Form Fields */}
            <div className="space-y-3">
              {/* Customer Phone & Name */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-400 block mb-1">
                    Customer Mobile *
                  </label>
                  <input
                    type="tel"
                    placeholder="9823144091"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white font-mono focus:border-sky-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-400 block mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    placeholder="Vedant Shinde"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {!isRushMode && (
                <>
                  {/* Brand Quick Chips */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">
                      Brand Selection (1-Tap)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {brands.map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setBrand(b)}
                          className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-all ${
                            brand === b
                              ? "bg-sky-500 text-white shadow-xs"
                              : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Model */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">
                      Device Model
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. iPhone 13 (128 GB)"
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-hidden"
                    />
                  </div>

                  {/* Condition Checklist Chips */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">
                      Counter Condition Checklist (Tap to toggle)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setChecklist((p) => ({ ...p, frontGlassBroken: !p.frontGlassBroken }))
                        }
                        className={`text-xs px-2.5 py-1.5 rounded-lg font-medium transition-all ${
                          checklist.frontGlassBroken
                            ? "bg-red-500/20 text-red-300 border border-red-500/40"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        Front Glass Broken
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setChecklist((p) => ({ ...p, touchResponding: !p.touchResponding }))
                        }
                        className={`text-xs px-2.5 py-1.5 rounded-lg font-medium transition-all ${
                          checklist.touchResponding
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        Touch Responding
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setChecklist((p) => ({ ...p, chargingPortOk: !p.chargingPortOk }))
                        }
                        className={`text-xs px-2.5 py-1.5 rounded-lg font-medium transition-all ${
                          checklist.chargingPortOk
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        Charging Port OK
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setChecklist((p) => ({ ...p, bodyDentScratch: !p.bodyDentScratch }))
                        }
                        className={`text-xs px-2.5 py-1.5 rounded-lg font-medium transition-all ${
                          checklist.bodyDentScratch
                            ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        Body Dent / Scratches
                      </button>
                    </div>
                  </div>

                  {/* Ground Reality Legal Shields */}
                  <div className="space-y-1.5 bg-slate-950/70 p-3 rounded-xl border border-slate-800 text-xs">
                    <label className="flex items-center gap-2 cursor-pointer text-amber-300 font-semibold">
                      <input
                        type="checkbox"
                        checked={isDeadOnArrival}
                        onChange={(e) => setIsDeadOnArrival(e.target.checked)}
                        className="rounded accent-amber-500"
                      />
                      <span>⚠️ Device Dead on Arrival (Attach legal waiver)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                      <input
                        type="checkbox"
                        checked={simTrayReturned}
                        onChange={(e) => setSimTrayReturned(e.target.checked)}
                        className="rounded accent-sky-500"
                      />
                      <span>📦 SIM card / Tray handed back to customer</span>
                    </label>
                  </div>

                  {/* 3x3 Pattern Lock & PIN */}
                  <div className="border border-slate-800 rounded-xl p-3 bg-slate-950/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold text-slate-400">
                        Device Lock Credentials
                      </span>
                      <input
                        type="text"
                        placeholder="PIN Code (e.g. 1409)"
                        value={pinCode}
                        onChange={(e) => setPinCode(e.target.value)}
                        className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white font-mono w-32"
                      />
                    </div>
                    <PatternLock value={patternCode} onChange={setPatternCode} />
                  </div>
                </>
              )}

              {/* Reported Issue */}
              <div>
                <label className="text-[11px] font-bold text-slate-400 block mb-1">
                  Reported Issue
                </label>
                <input
                  type="text"
                  value={reportedIssue}
                  onChange={(e) => setReportedIssue(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-hidden"
                />
              </div>
            </div>

            {/* Action Submit */}
            <div className="pt-2 border-t border-slate-800 flex gap-2">
              <button
                type="button"
                onClick={handleCreateJob}
                className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-xl text-sm transition-all shadow-lg shadow-emerald-600/30"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 text-slate-100 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-white">Settle Bill & Print Invoice</h3>
              </div>
              <button
                onClick={() => setCheckoutJob(null)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1 bg-slate-800 rounded"
              >
                ✕ Close
              </button>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Job:</span>
                <span className="font-bold text-white">{checkoutJob.jobNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Customer:</span>
                <span>{checkoutJob.customer.name}</span>
              </div>
              <div className="flex justify-between text-sm font-bold pt-1 border-t border-slate-800 text-sky-300">
                <span>Total Due:</span>
                <span>
                  ₹{checkoutJob.items?.reduce((a: number, b: any) => a + b.sellingPrice, 0) || 0}
                </span>
              </div>
            </div>

            {/* Bill Type Toggle (Kacha vs Pakka) */}
            <div>
              <label className="text-[11px] font-bold text-slate-400 block mb-1">
                Invoice Format (1-Click Switch)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setInvoiceType("CASH_MEMO")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                    invoiceType === "CASH_MEMO"
                      ? "bg-sky-500/20 text-sky-300 border-sky-500 shadow-sm"
                      : "bg-slate-800 text-slate-400 border-slate-700"
                  }`}
                >
                  Simple Cash Memo (Non-GST)
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceType("GST_TAX_INVOICE")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                    invoiceType === "GST_TAX_INVOICE"
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500 shadow-sm"
                      : "bg-slate-800 text-slate-400 border-slate-700"
                  }`}
                >
                  GST Tax Bill (18% Split)
                </button>
              </div>
            </div>

            {/* Payment Method Split */}
            <div>
              <label className="text-[11px] font-bold text-slate-400 block mb-1">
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
                        ? "bg-slate-700 text-white ring-2 ring-sky-500"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic UPI QR Code */}
            {paymentMode !== "CASH" && checkoutUpiQr && (
              <div className="flex flex-col items-center bg-white p-3 rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={checkoutUpiQr} alt="UPI QR" className="w-36 h-36" />
                <span className="text-[10px] text-slate-800 font-bold mt-1">
                  Scan to Pay (Exact amount pre-filled)
                </span>
              </div>
            )}

            <button
              onClick={handleSettleCheckout}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl text-sm transition-all shadow-lg shadow-emerald-600/30"
            >
              Complete Settle & Handover Device
            </button>
          </div>
        </div>
      )}

      {/* Ledger & Supplier Udhari Modal */}
      {showLedgerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 text-slate-100 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-white">Daily Ledger & Supplier Udhari</h3>
              </div>
              <button
                onClick={() => setShowLedgerModal(false)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1 bg-slate-800 rounded"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-3">
              {/* Daily Counter Totals */}
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block">Today's Cash Drawer</span>
                  <span className="text-xl font-black text-emerald-400">₹3,400</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block">Today's UPI Bank</span>
                  <span className="text-xl font-black text-sky-400">₹6,850</span>
                </div>
              </div>

              {/* Wholesale Supplier Payables (Udhari) */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                <h4 className="text-xs font-bold text-slate-300">
                  Wholesale Supplier Credit (Udhari)
                </h4>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-slate-800">
                    <div>
                      <span className="font-bold text-white">Raju Bhai Screen Wholesale</span>
                      <span className="text-[10px] text-slate-500 block">Gaffar Market Hub</span>
                    </div>
                    <span className="font-mono font-bold text-red-400">₹5,600 Due</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <div>
                      <span className="font-bold text-white">Omkar Spare Parts & Flex</span>
                      <span className="text-[10px] text-slate-500 block">Station Road</span>
                    </div>
                    <span className="font-mono font-bold text-red-400">₹1,450 Due</span>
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
