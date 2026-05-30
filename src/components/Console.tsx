/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { GraphicTier } from "../types";

interface ConsoleProps {
  graphicTier: GraphicTier;
  logs: string[];
  onCommand: (cmd: string) => { output: string; success: boolean };
}

export default function Console({ graphicTier, logs, onCommand }: ConsoleProps) {
  const [input, setInput] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom whenever logs change
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    onCommand(input.trim());
    setInput("");
  };

  // Tier 0 ASCII does not render the interactive console - it's a raw unstyled div of logs!
  if (graphicTier === GraphicTier.TIER_0_ASCII) {
    return (
      <div id="ascii_console" className="border-1 border-black p-2 font-mono text-xs max-h-40 overflow-y-auto mb-4 bg-white text-black">
        <div className="font-bold border-b border-black mb-1">STREAMS DBG DIRECTORY:</div>
        {logs.slice(-5).map((log, idx) => (
          <div key={idx} id={`log_ascii_${idx}`} className="leading-tight">
            &gt; {log}
          </div>
        ))}
      </div>
    );
  }

  // Choose style classes based on graphicTier
  let borderClass = "";
  let bgClass = "";
  let fontColorClass = "";
  let titleBar = "";
  let showInput = true;

  switch (graphicTier) {
    case GraphicTier.TIER_1_TERMINAL:
      borderClass = "border-2 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.3)]";
      bgClass = "bg-neutral-950/95 relative overflow-hidden";
      fontColorClass = "text-emerald-400 font-mono";
      titleBar = "bg-emerald-950/60 text-emerald-300 border-b border-emerald-800 text-xs px-3 py-1 flex items-center gap-2";
      break;

    case GraphicTier.TIER_2_ARCADE:
      borderClass = "border-4 border-double border-yellow-400";
      bgClass = "bg-blue-950/95";
      fontColorClass = "text-yellow-300 font-sans tracking-wide text-[13px]";
      titleBar = "bg-yellow-400 text-blue-900 border-b-2 border-yellow-500 text-xs px-2 py-1 flex justify-between font-bold";
      break;

    case GraphicTier.TIER_3_CYBERPUNK:
      borderClass = "border-r-4 border-b-4 border-l border-t border-fuchsia-500 shadow-[2px_2px_10px_#f50057]";
      bgClass = "bg-zinc-950/90";
      fontColorClass = "text-cyan-400 font-mono text-xs";
      titleBar = "bg-gradient-to-r from-fuchsia-950 to-cyan-950 text-fuchsia-300 text-xs px-3 py-1 font-mono uppercase tracking-widest border-b border-fuchsia-500";
      break;

    case GraphicTier.TIER_4_GLASSMORPHISM:
    default:
      borderClass = "border border-white/20 backdrop-blur-md rounded-xl shadow-xl shadow-black/10";
      bgClass = "bg-slate-900/60";
      fontColorClass = "text-slate-200 font-mono text-xs";
      titleBar = "bg-slate-800/40 text-slate-300 rounded-t-xl text-xs px-3 py-1.5 flex items-center gap-1.5 border-b border-white/10";
      break;
  }

  return (
    <div id="styled_console_wrapper" className={`${borderClass} ${bgClass} flex flex-col h-56 transition-all duration-300 relative`}>
      {/* Visual background CRT line effect for Terminal CRT */}
      {graphicTier === GraphicTier.TIER_1_TERMINAL && (
        <div id="crt_scanline" className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90s,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] z-10 opacity-70" />
      )}

      {/* Header bar and terminal utilities */}
      {graphicTier === GraphicTier.TIER_1_TERMINAL && (
        <div id="bar_term" className={titleBar}>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>v1.0.4-live-monitor // terminal@root</span>
        </div>
      )}

      {graphicTier === GraphicTier.TIER_2_ARCADE && (
        <div id="bar_arcade" className={titleBar}>
          <span>[SYSTEM DIRECTORY CONFIG]</span>
          <span className="animate-blink">INSERT COIN</span>
        </div>
      )}

      {graphicTier === GraphicTier.TIER_3_CYBERPUNK && (
        <div id="bar_cyber" className={titleBar}>
          <span>CYBER_KIRTI_VM // SYS_LOGS</span>
        </div>
      )}

      {graphicTier === GraphicTier.TIER_4_GLASSMORPHISM && (
        <div id="bar_glass" className={titleBar}>
          <div className="flex gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <span className="ml-2 text-slate-400 font-medium select-none">Optimizer Diagnostics</span>
        </div>
      )}

      {/* Compiler Logs Panel */}
      <div
        id="console_logs_list"
        ref={containerRef}
        className={`flex-1 p-3 overflow-y-auto overflow-x-hidden select-text ${fontColorClass} z-0 leading-relaxed`}
      >
        {logs.map((log, index) => (
          <div key={index} id={`log_line_${index}`} className="group hover:bg-white/5 px-1 py-0.5 rounded transition-colors break-words">
            <span className="opacity-50 select-none mr-2 font-mono text-[10px]">
              {String(index + 1).padStart(3, "0")}
            </span>
            <span className="whitespace-pre-wrap">{log}</span>
          </div>
        ))}
      </div>

      {/* Interactive Command formulation line */}
      {showInput && (
        <form
          id="cmd_entry_form"
          onSubmit={handleSubmit}
          className={`flex items-center gap-1 border-t px-2 py-1.5 z-10 ${
            graphicTier === GraphicTier.TIER_1_TERMINAL
              ? "border-emerald-900 bg-neutral-950 text-emerald-400"
              : graphicTier === GraphicTier.TIER_2_ARCADE
              ? "border-yellow-500 bg-blue-950 text-yellow-300"
              : graphicTier === GraphicTier.TIER_3_CYBERPUNK
              ? "border-fuchsia-950 bg-zinc-950 text-cyan-400"
              : "border-white/10 bg-slate-900/40 text-slate-200"
          }`}
        >
          <span className="font-bold select-none px-1 text-xs md:text-sm">
            {graphicTier === GraphicTier.TIER_1_TERMINAL
              ? "root@aistudio:~$"
              : graphicTier === GraphicTier.TIER_2_ARCADE
              ? "CMD >"
              : graphicTier === GraphicTier.TIER_3_CYBERPUNK
              ? "SYS-CORE//"
              : "$"}
          </span>
          <input
            id="cmd_input_field"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type 'help' for commands, cheat with 'cheat:semicolon'..."
            className="flex-1 bg-transparent border-none outline-none focus:ring-0 font-mono text-xs md:text-sm placeholder:opacity-30 pl-1"
            autoComplete="off"
            spellCheck="false"
          />
        </form>
      )}
    </div>
  );
}
