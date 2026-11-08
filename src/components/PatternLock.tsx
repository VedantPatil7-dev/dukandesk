"use client";

import React, { useState } from "react";
import { RotateCcw, Lock } from "lucide-react";

interface PatternLockProps {
  value: string; // e.g. "0-1-2-5-8" or ""
  onChange: (pattern: string) => void;
}

export function PatternLock({ value, onChange }: PatternLockProps) {
  const selectedNodes = value ? value.split("-").map(Number) : [];
  const [isDrawing, setIsDrawing] = useState(false);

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
    <div className="flex flex-col items-center bg-slate-900 border border-slate-700/60 rounded-xl p-3 max-w-[260px] mx-auto select-none">
      <div className="flex items-center justify-between w-full mb-2 px-1 text-xs text-slate-300">
        <span className="flex items-center gap-1 font-medium text-amber-400">
          <Lock className="w-3.5 h-3.5" /> 3x3 Pattern Lock
        </span>
        <button
          type="button"
          onClick={handleClear}
          className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white transition-colors bg-slate-800 hover:bg-slate-700 px-2 py-0.5 rounded"
        >
          <RotateCcw className="w-3 h-3" /> Clear
        </button>
      </div>

      {/* SVG Canvas with 3x3 Dots and connecting lines */}
      <div className="relative w-48 h-48 bg-slate-950/70 rounded-lg border border-slate-800 p-2">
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
                stroke="#38bdf8"
                strokeWidth="3.5"
                strokeLinecap="round"
                className="opacity-90 animate-pulse"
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
                className="flex items-center justify-center cursor-pointer"
                onClick={() => handleNodeClick(index)}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold transition-all duration-150 ${
                    isSelected
                      ? "bg-sky-500 text-white ring-4 ring-sky-500/30 scale-110 shadow-lg shadow-sky-500/50"
                      : "bg-slate-700 hover:bg-slate-600 text-slate-400"
                  }`}
                >
                  {isSelected ? selectionOrder : "•"}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-2 text-[11px] text-slate-400 text-center">
        {selectedNodes.length === 0 ? (
          <span>Tap dots in order to draw lock pattern</span>
        ) : (
          <span className="text-sky-300 font-mono">
            Sequence: {selectedNodes.join(" → ")}
          </span>
        )}
      </div>
    </div>
  );
}
