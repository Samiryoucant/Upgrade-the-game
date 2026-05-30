/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { GraphicTier, SystemBug, Particle } from "../types";
import { Play, Bug, Flame, Terminal, Award, Zap } from "lucide-react";

interface GameStageArenaProps {
  graphicTier: GraphicTier;
  score: number;
  clickPower: number;
  currentBug: SystemBug | null;
  onStompBug: (damage: number) => void;
  onManualCompile: (e: React.MouseEvent<HTMLButtonElement>) => void;
  activeMultiplier: number;
  activePowerupName?: string | null;
  isBatterySaver?: boolean;
}

export default function GameStageArena({
  graphicTier,
  score,
  clickPower,
  currentBug,
  onStompBug,
  onManualCompile,
  activeMultiplier,
  activePowerupName,
  isBatterySaver = false,
}: GameStageArenaProps) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Core loop to animate floating particles
  useEffect(() => {
    if (isBatterySaver) {
      setParticles([]);
      return;
    }
    let animationId: number;

    const updateParticles = () => {
      setParticles((prev) =>
        prev
          .map((p) => ({
            ...p,
            x: p.x + Math.cos(p.angle) * p.velocity,
            y: p.y + Math.sin(p.angle) * p.velocity + 0.3, // apply subtle simulated gravity
            opacity: p.opacity - 0.02,
            scale: p.scale - 0.01,
          }))
          .filter((p) => p.opacity > 0 && p.scale > 0)
      );
      animationId = requestAnimationFrame(updateParticles);
    };

    animationId = requestAnimationFrame(updateParticles);
    return () => cancelAnimationFrame(animationId);
  }, [isBatterySaver]);

  // Handle spawn of numbers on clicks
  const spawnParticle = (clientX: number, clientY: number, label: string) => {
    if (isBatterySaver) return;
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.8; // mostly upwards
    const velocity = 2 + Math.random() * 3;

    // Pick visual color based on Graphic Tier
    let color = "text-black";
    if (graphicTier === GraphicTier.TIER_1_TERMINAL) color = "text-emerald-400 font-mono shadow-emerald-500";
    if (graphicTier === GraphicTier.TIER_2_ARCADE) color = "text-yellow-400 font-bold font-sans drop-shadow-md";
    if (graphicTier === GraphicTier.TIER_3_CYBERPUNK) color = "text-cyan-400 font-extrabold shadow-cyan-400";
    if (graphicTier === GraphicTier.TIER_4_GLASSMORPHISM) color = "text-rose-400 font-sans font-semibold";

    const newParticle: Particle = {
      id: Date.now() + Math.random(),
      x,
      y,
      text: label,
      color,
      angle,
      velocity,
      opacity: 1,
      scale: 1,
    };

    setParticles((prev) => [...prev, newParticle].slice(-25)); // limit max elements
  };

  const handleCompilerClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Determine point label
    const pointsGained = clickPower * activeMultiplier;
    spawnParticle(e.clientX, e.clientY, `+${pointsGained.toFixed(0)}b`);
    onManualCompile(e);
  };

  const handleBugClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!currentBug) return;
    spawnParticle(e.clientX, e.clientY, "SPLATT!");
    onStompBug(clickPower);
  };

  // ==================== TIER 0: BAREBONES ASCII STABILIZER ====================
  if (graphicTier === GraphicTier.TIER_0_ASCII) {
    return (
      <div id="ascii_game_canvas" className="border-1 border-black p-4 mb-4 font-serif bg-white text-black min-h-[300px]">
        <h1 className="text-xl font-bold">GAME SCREEN:</h1>
        <p className="my-2">Raw Bytes: {score.toFixed(0)}</p>
        <button
          onClick={handleCompilerClick as any}
          className="border border-black px-4 py-2 hover:bg-black hover:text-white cursor-pointer active:bg-neutral-800 transition-colors"
        >
          PRESS BUTTON TO BUILD CODE
        </button>

        {currentBug && (
          <div className="border border-dashed border-red-500 p-2 my-4 bg-red-100">
            <p className="font-bold text-red-700">BUG FOUND: {currentBug.name}</p>
            <p>HP: {currentBug.currentHealth}/{currentBug.maxHealth}</p>
            <button
              onClick={handleBugClick as any}
              className="border border-red-700 text-red-700 px-3 py-1 hover:bg-red-700 hover:text-white cursor-pointer"
            >
              CRUSH BUG
            </button>
          </div>
        )}
      </div>
    );
  }

  // Choose layouts based on Tier upgrade levels
  return (
    <div
      id="upgraded_game_canvas"
      ref={containerRef}
      className={`relative rounded-xl min-h-[340px] flex flex-col justify-between p-6 overflow-hidden transition-all duration-500 border select-none ${
        graphicTier === GraphicTier.TIER_1_TERMINAL
          ? "bg-neutral-950 border-emerald-900 text-emerald-400 shadow-[inset_0_0_20px_rgba(16,185,129,0.15)]"
          : graphicTier === GraphicTier.TIER_2_ARCADE
          ? "bg-indigo-950 border-yellow-400 border-4 text-white shadow-lg shadow-indigo-900/30"
          : graphicTier === GraphicTier.TIER_3_CYBERPUNK
          ? "bg-zinc-950 border-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.3)] text-cyan-200"
          : "bg-gradient-to-br from-indigo-950 via-slate-900 to-violet-950 border-white/10 shadow-2xl text-slate-200 rounded-2xl"
      }`}
    >
      {/* Background visual styles */}
      {graphicTier === GraphicTier.TIER_1_TERMINAL && (
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.01)_50%,rgba(0,0,0,0.15)_50%)] bg-[length:100%_6px]" />
      )}

      {graphicTier === GraphicTier.TIER_3_CYBERPUNK && !isBatterySaver && (
        <div className="pointer-events-none absolute inset-0 opacity-10 flex flex-wrap gap-2 text-[10px] font-mono leading-none select-none overflow-hidden text-cyan-500">
          {Array.from({ length: 15 }).map((_, i) => (
            <div key={i} className="animate-pulse" style={{ animationDelay: `${i * 300}ms` }}>
              0101010010101000101111001010101001011
            </div>
          ))}
        </div>
      )}

      {graphicTier === GraphicTier.TIER_4_GLASSMORPHISM && (
        <>
          {!isBatterySaver && (
            <div className="pointer-events-none absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-500/10 via-indigo-500/0 to-purple-500/5 animate-pulse" />
          )}
          <div className="absolute top-4 right-4 text-[10px] uppercase font-mono tracking-wider bg-white/5 border border-white/10 px-2 py-1 rounded-md backdrop-blur-sm text-indigo-300">
            Render Pipeline: {isBatterySaver ? "Power Saver V4.0" : "Stable V4.0"}
          </div>
        </>
      )}

      {/* Floating particles rendering inside container */}
      {particles.map((p) => (
        <div
          key={p.id}
          className={`absolute pointer-events-none ${p.color} text-sm md:text-base font-bold z-30 transform -translate-x-1/2 -translate-y-1/2 transition-all`}
          style={{
            left: `${p.x}px`,
            top: `${p.y}px`,
            opacity: p.opacity,
            transform: `translate(-50%, -50%) scale(${p.scale})`,
          }}
        >
          {p.text}
        </div>
      ))}

      {/* TIER SCORE HEADER BAR */}
      <div id="game_stage_status_bar" className="flex justify-between items-center z-10">
        <div className="flex flex-col">
          <span
            className={`text-[10px] uppercase tracking-widest ${
              graphicTier === GraphicTier.TIER_1_TERMINAL
                ? "text-emerald-600 font-mono"
                : graphicTier === GraphicTier.TIER_2_ARCADE
                ? "text-yellow-500 text-xs font-bold"
                : graphicTier === GraphicTier.TIER_3_CYBERPUNK
                ? "text-cyan-500 font-mono"
                : "text-slate-400 font-medium"
            }`}
          >
            Compiler Output
          </span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span
              className={`text-2xl font-extrabold ${
                graphicTier === GraphicTier.TIER_1_TERMINAL
                  ? "text-emerald-400 font-mono shadow-emerald-500/20"
                  : graphicTier === GraphicTier.TIER_2_ARCADE
                  ? "text-yellow-400 font-black"
                  : graphicTier === GraphicTier.TIER_3_CYBERPUNK
                  ? "text-cyan-400 tracking-wider shadow-sm font-mono"
                  : "text-indigo-100 font-sans tracking-tight"
              }`}
            >
              {score.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
            <span
              className={`text-xs ${
                graphicTier === GraphicTier.TIER_1_TERMINAL
                  ? "text-emerald-600"
                  : graphicTier === GraphicTier.TIER_2_ARCADE
                  ? "text-slate-400 font-bold"
                  : graphicTier === GraphicTier.TIER_3_CYBERPUNK
                  ? "text-cyan-600"
                  : "text-indigo-400 font-semibold"
              }`}
            >
              Bytes
            </span>
          </div>
        </div>

        {/* ACTIVE MULTIPLIER/POWERUP HUD */}
        {(activeMultiplier > 1 || activePowerupName) && (
          <div
            id="arena_power_hud"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs animate-bounce z-10 ${
              graphicTier === GraphicTier.TIER_1_TERMINAL
                ? "bg-emerald-950/40 border-emerald-800 text-emerald-300"
                : graphicTier === GraphicTier.TIER_2_ARCADE
                ? "bg-yellow-400 border-yellow-500 text-indigo-950 font-bold"
                : graphicTier === GraphicTier.TIER_3_CYBERPUNK
                ? "bg-cyan-950/60 border-cyan-500 text-cyan-200"
                : "bg-white/5 border-white/10 backdrop-blur text-purple-300 shadow-xl"
            }`}
          >
            <Zap className="w-3.5 h-3.5 animate-pulse text-yellow-400" />
            <div className="flex flex-col leading-none">
              <span className="font-bold text-[10px] uppercase tracking-wider">
                {activePowerupName || "Overclock"}
              </span>
              <span className="text-[11px] font-extrabold mt-0.5">
                x{activeMultiplier.toFixed(1)} Boosting!
              </span>
            </div>
          </div>
        )}
      </div>

      {/* CORE WORKSPACE / CLICKABLE BLOCK */}
      <div id="game_stage_arena_center" className="flex-1 flex items-center justify-center py-6 z-10">
        {!currentBug ? (
          /* Normal Compilation Block */
          <button
            onClick={handleCompilerClick}
            className={`group flex flex-col items-center justify-center p-6 transition-all duration-300 cursor-pointer ${
              graphicTier === GraphicTier.TIER_1_TERMINAL
                ? "border-2 border-dashed border-emerald-800 hover:border-emerald-500 hover:bg-emerald-950/20 active:scale-95 w-44 h-44 rounded-md"
                : graphicTier === GraphicTier.TIER_2_ARCADE
                ? "bg-indigo-600 hover:bg-indigo-500 border-4 border-yellow-400 active:translate-y-1 w-40 h-40 shadow-[0_6px_0_#9CA3AF] active:shadow-[0_2px_0_#9CA3AF] rounded-none justify-around"
                : graphicTier === GraphicTier.TIER_3_CYBERPUNK
                ? "border-2 border-cyan-400/80 bg-cyan-950/30 hover:shadow-[0_0_25px_#06b6d4] active:scale-95 w-40 h-40 rounded-full flex items-center justify-center"
                : "bg-slate-800/40 hover:bg-slate-800/80 border border-white/10 backdrop-blur-lg hover:border-indigo-500 hover:shadow-[0_0_30px_rgba(99,102,241,0.25)] active:scale-[0.98] w-44 h-44 rounded-3xl"
            }`}
          >
            {graphicTier === GraphicTier.TIER_1_TERMINAL && (
              <>
                <Terminal className="w-10 h-10 mb-2 group-hover:scale-110 transition-transform" />
                <span className="font-mono text-xs font-semibold text-center mt-1">
                  COMPILE()
                </span>
                <span className="text-[9px] text-emerald-600 block mt-1 font-mono">
                  +{clickPower.toFixed(0)}b per cycle
                </span>
              </>
            )}

            {graphicTier === GraphicTier.TIER_2_ARCADE && (
              <>
                <Play className="w-12 h-12 text-yellow-400 group-hover:animate-bounce" />
                <span className="font-bold tracking-widest text-[12px] uppercase">
                  BUILD CODE
                </span>
                <div className="bg-yellow-400 text-indigo-950 text-[10px] px-2 py-0.5 rounded font-black font-mono">
                  +{clickPower.toFixed(0)} CP
                </div>
              </>
            )}

            {graphicTier === GraphicTier.TIER_3_CYBERPUNK && (
              <div className="flex flex-col items-center">
                <div className="relative">
                  <div className="absolute inset-0 rounded-full bg-cyan-500/20 animate-ping" />
                  <Flame className="w-11 h-11 text-cyan-400 relative z-10" />
                </div>
                <span className="text-xs uppercase font-mono tracking-widest mt-2">
                  RUN CORE
                </span>
              </div>
            )}

            {graphicTier === GraphicTier.TIER_4_GLASSMORPHISM && (
              <>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-500 to-rose-500 flex items-center justify-center shadow-xl group-hover:rotate-12 transition-transform duration-300">
                  <Flame className="w-7 h-7 text-white" />
                </div>
                <span className="font-medium text-xs mt-3 bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">
                  Automate Compiler
                </span>
                <span className="text-[10px] text-indigo-400 block mt-1 font-medium select-none">
                  Click to build manually
                </span>
              </>
            )}
          </button>
        ) : (
          /* ACTIVE SYSTEM BUG ENCOUNTER! */
          <div
            onClick={handleBugClick}
            id="arena_bug_fighter"
            className="flex flex-col items-center justify-center p-5 rounded-2xl cursor-pointer select-none max-w-sm w-full group transition-all duration-300 animate-pulse active:scale-95 text-center bg-rose-950/20 border border-rose-500/40 hover:bg-rose-950/30"
          >
            <div className="relative">
              <div className="absolute inset-x-[-15px] inset-y-[-10px] bg-rose-500/30 rounded-full blur-xl group-hover:opacity-100 opacity-60 transition-opacity" />
              <Bug className="w-14 h-14 text-rose-500 relative z-10 group-hover:rotate-12 transition-transform" />
            </div>

            <div className="mt-4 w-full">
              <span className="text-[10px] text-rose-400 uppercase tracking-widest font-mono block">
                🚨 {currentBug.severity} BUG DETECTED
              </span>
              <span
                className={`text-sm font-extrabold font-sans mt-0.5 block ${
                  graphicTier === GraphicTier.TIER_2_ARCADE ? "text-yellow-400 font-sans" : "text-white"
                }`}
              >
                {currentBug.name}
              </span>

              {/* Red HP bar */}
              <div className="mt-3 bg-rose-950 border border-rose-500/30 h-3 rounded-full w-full overflow-hidden relative">
                <div
                  className="bg-rose-500 h-full transition-all duration-150"
                  style={{ width: `${(currentBug.currentHealth / currentBug.maxHealth) * 100}%` }}
                />
              </div>

              <div className="flex justify-between text-[10px] text-rose-400 font-mono mt-1 w-full px-1">
                <span>HEALTH: {currentBug.currentHealth.toFixed(0)} HP</span>
                <span>Reward: +{currentBug.rewardBytes} Bytes</span>
              </div>
            </div>

            <span className="mt-3 text-[10px] text-rose-300 font-medium italic select-none">
              Click repeatedly to Squish the Bug!
            </span>
          </div>
        )}
      </div>

      {/* FOOTER GRAPH DISTRIBUTIONS */}
      <div id="game_stage_status_footer" className="z-10 text-[10px] font-mono opacity-40 select-none flex justify-between">
        {graphicTier === GraphicTier.TIER_1_TERMINAL && (
          <>
            <span>BUFFER_INDEX_OK</span>
            <span>SYSTEM_CPU_LOAD: 12%</span>
          </>
        )}

        {graphicTier === GraphicTier.TIER_2_ARCADE && (
          <>
            <span>STAGE 1-1</span>
            <span>HIGH SCORE: 9999999</span>
          </>
        )}

        {graphicTier === GraphicTier.TIER_3_CYBERPUNK && (
          <>
            <span>SECURE_SHELL_TUNNEL = ON</span>
            <span>PING: 8ms // CLUSTERS: OK</span>
          </>
        )}

        {graphicTier === GraphicTier.TIER_4_GLASSMORPHISM && (
          <>
            <span className="text-slate-500">Workspace Sandbox active</span>
            <span className="text-indigo-400">Idle Engine active (UTC)</span>
          </>
        )}
      </div>
    </div>
  );
}
