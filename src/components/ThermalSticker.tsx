"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Printer } from "lucide-react";

interface ThermalStickerProps {
  jobNumber: string;
  customerName: string;
  customerPhone: string;
  deviceModel: string;
  pinCode?: string;
  patternCode?: string;
  reportedIssue: string;
  trackUrl: string;
  isDeadOnArrival?: boolean;
  shopName?: string;
  onClose?: () => void;
}

export function ThermalSticker({
  jobNumber,
  customerName,
  customerPhone,
  deviceModel,
  pinCode,
  patternCode,
  reportedIssue,
  trackUrl,
  isDeadOnArrival = false,
  shopName = "Sai Mobiles & Service",
  onClose,
}: ThermalStickerProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    QRCode.toDataURL(trackUrl, {
      width: 140,
      margin: 1,
      color: { dark: "#000000", light: "#ffffff" },
    }).then(setQrDataUrl);
  }, [trackUrl]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-5 text-slate-800 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-sky-600" />
            <h3 className="font-bold text-slate-900">58mm Thermal Device Sticker</h3>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-700 text-sm px-2 py-1 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
            >
              ✕ Close
            </button>
          )}
        </div>

        {/* Printable 58mm Thermal Preview Box */}
        <div className="flex justify-center my-2">
          <div
            id="printable-sticker"
            className="w-[260px] bg-white text-black p-3.5 rounded-xl shadow-sm font-mono text-xs border border-gray-300 select-all print:w-[58mm] print:p-0 print:border-none print:shadow-none"
          >
            <div className="text-center border-b-2 border-black pb-1 mb-1">
              <div className="font-black text-sm tracking-wide uppercase">{shopName}</div>
              <div className="text-[10px] text-gray-700">REPAIR BENCH TAG</div>
            </div>

            <div className="text-center my-2 bg-black text-white py-1 rounded-sm">
              <span className="text-base font-black tracking-widest">{jobNumber}</span>
            </div>

            <div className="space-y-1 text-[11px] border-b border-dashed border-gray-400 pb-2 mb-2">
              <div className="flex justify-between">
                <span className="font-bold">Cust:</span>
                <span className="truncate max-w-[170px]">{customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold">Mob:</span>
                <span>{customerPhone}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold">Device:</span>
                <span className="font-bold truncate max-w-[160px]">{deviceModel}</span>
              </div>
              {pinCode && (
                <div className="flex justify-between bg-gray-100 px-1 py-0.5 rounded">
                  <span className="font-bold">PIN:</span>
                  <span className="font-black text-sm">{pinCode}</span>
                </div>
              )}
              {patternCode && (
                <div className="flex justify-between bg-gray-100 px-1 py-0.5 rounded">
                  <span className="font-bold">Pattern:</span>
                  <span className="font-bold">{patternCode}</span>
                </div>
              )}
              {isDeadOnArrival && (
                <div className="text-[10px] text-red-600 font-bold border border-red-500 px-1 text-center mt-1">
                  * DEAD ON ARRIVAL WAIVER *
                </div>
              )}
            </div>

            <div className="text-[10px] mb-2 leading-tight">
              <span className="font-bold">Issue: </span>
              <span>{reportedIssue}</span>
            </div>

            {/* QR Code */}
            <div className="flex flex-col items-center justify-center pt-1 border-t border-dashed border-gray-400">
              {qrDataUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qrDataUrl} alt="Job QR" className="w-24 h-24" />
              )}
              <span className="text-[9px] text-gray-700 tracking-tighter">Scan for live health passbook</span>
              <span className="text-[8px] text-gray-500 mt-0.5">Powered by DukanDesk</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={handlePrint}
            className="flex-1 flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-all shadow-md shadow-sky-600/20"
          >
            <Printer className="w-4 h-4" /> Print Sticker / Slip
          </button>
        </div>

        <p className="text-[11px] text-slate-500 text-center mt-2">
          Peel and stick this sticker to the device back cover or parts tray to eliminate workbench mix-ups.
        </p>
      </div>
    </div>
  );
}
