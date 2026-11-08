"use client";

import React, { useState } from "react";
import { RotateCcw, Lock } from "lucide-react";

interface PatternLockProps {
  value: string; // e.g. "0-1-2-5-8" or ""
  onChange: (pattern: string) => void;
}

export function PatternLock({ value, onChange }: PatternLockProps) {
  const selectedNodes = value ? value.split("-").map(Number) : [];

  // 3x3 Grid node coordinates (percentage-based: 20%, 50%, 80%)
  const nodeCoords = [
    { x: 20, y: 20 }, { x: 50, y: 20 }, { x: 80, y: 20 },
    { x: 20, y: 50 }, { x: 50, y: 50 }, { x: 80, y: 50 },
    { x: 20, y: 80 }, { x: 50, y: 80 }, { x: 80, y: 80 },
  ];

  const handleNodeClick = (index: number) => {
    if (selectedNodes.includes(index)) return;
    const newSeq = [...selectedNodes, index];
    onChange(newSeq.join("-"));
  };

  const handleClear = () => {
    onChange("");
  };

  return (
    <div className="flex flex-col items-center bg-white border border-slate-200 shadow-xs rounded-xl p-3 max-w-[260px] mx-auto select-none">
      <div className="flex items-center justify-between w-full mb-2 px-1 text-xs">
        <span className="flex items-center gap-1 font-semibold text-slate-700">
          <Lock className="w-3.5 h-3.5 text-sky-600" /> 3x3 Pattern Lock
        </span>
        <button
          type="button"
          onClick={handleClear}
          className="flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 transition-colors bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded"
        >
          <RotateCcw className="w-3 h-3" /> Clear
        </button>
      </div>

      {/* SVG Canvas with 3x3 Dots and connecting lines */}
      <div className="relative w-48 h-48 bg-slate-50 rounded-xl border border-slate-200 p-2">
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {selectedNodes.map((nodeIndex, i) => {
            if (i === 0) return null;
            const prevIndex = selectedNodes[i - 1];
            const p1 = nodeCoords[prevIndex];
            const p2 = nodeCoords[nodeIndex];
            return (
              <line
                key={`line-${i}`}
                x1={`${p1.x}%`}
                y1={`${p1.y}%`}
                x2={`${p2.x}%`}
                y2={`${p2.y}%`}
                stroke="#0284c7"
                strokeWidth="4"
                strokeLinecap="round"
                className="opacity-90"
              />
            );
          })}
        </svg>

        {/* 9 Interactive Tap Nodes */}
        <div className="relative z-10 grid grid-cols-3 grid-rows-3 h-full w-full">
          {nodeCoords.map((coord, index) => {
            const isSelected = selectedNodes.includes(index);
            const selectionOrder = selectedNodes.indexOf(index) + 1;

            return (
              <div
                key={index}
                className="flex items-center justify-center cursor-pointer p-1"
                onClick={() => handleNodeClick(index)}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-150 ${
                    isSelected
                      ? "bg-sky-600 text-white ring-4 ring-sky-100 shadow-md scale-110"
                      : "bg-white border-2 border-slate-300 hover:border-slate-400 text-slate-400 hover:bg-slate-100"
                  }`}
                >
                  {isSelected ? selectionOrder : "•"}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-2 text-[11px] text-slate-500 text-center">
        {selectedNodes.length === 0 ? (
          <span>Tap dots in order to draw lock pattern</span>
        ) : (
          <span className="text-sky-700 font-mono font-semibold">
            Sequence: {selectedNodes.join(" → ")}
          </span>
        )}
      </div>
    </div>
  );
}
