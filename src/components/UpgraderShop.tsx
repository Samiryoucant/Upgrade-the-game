/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Upgrade, GraphicTier, AudioTier } from "../types";
import { Monitor, Volume2, Cpu, Bot, Coins, Ban } from "lucide-react";

interface UpgraderShopProps {
  score: number;
  prApprovals: number;
  upgrades: Upgrade[];
  graphicTier: GraphicTier;
  audioTier: AudioTier;
  onBuyUpgrade: (id: string, useTickets?: boolean) => void;
}

export default function UpgraderShop({
  score,
  prApprovals,
  upgrades,
  graphicTier,
  audioTier,
  onBuyUpgrade,
}: UpgraderShopProps) {
  const [activeTab, setActiveTab] = useState<"all" | "graphics" | "audio" | "mechanics" | "legendary">("all");

  const filteredUpgrades = upgrades.filter((up) => {
    if (activeTab === "all") return true;
    if (activeTab === "graphics" && up.category === "graphics") return true;
    if (activeTab === "audio" && up.category === "audio") return true;
    if (activeTab === "mechanics" && up.category === "mechanics") return true;
    if (activeTab === "legendary" && up.category === "autobuyers") return true;
    return false;
  });

  const getUpgradeIcon = (category: string) => {
    switch (category) {
      case "graphics":
        return <Monitor className="w-5 h-5 text-indigo-400" />;
      case "audio":
        return <Volume2 className="w-5 h-5 text-emerald-400" />;
      case "mechanics":
        return <Cpu className="w-5 h-5 text-blue-400" />;
      case "autobuyers":
      default:
        return <Bot className="w-5 h-5 text-purple-400" />;
    }
  };

  // Helper to check if an upgrade is already fully purchased
  const isMaxLevel = (up: Upgrade) => {
    if (up.id === "graphics_tier" && up.level >= 4) return true;
    if (up.id === "audio_tier" && up.level >= 2) return true;
    if (up.maxLevel && up.level >= up.maxLevel) return true;
    return false;
  };

  return (
    <div id="shop_component" className="flex flex-col h-full">
      {/* Tab Selectors */}
      <div id="shop_tab_bar" className="flex flex-wrap gap-1.5 mb-4 border-b border-white/10 pb-3">
        {(["all", "graphics", "audio", "mechanics", "legendary"] as const).map((tab) => (
          <button
            key={tab}
            id={`shop_tab_${tab}`}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
              activeTab === tab
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                : "bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {tab === "legendary" ? "AI Assistants" : tab}
          </button>
        ))}
      </div>

      {/* CURRENCY OVERVIEW ROW */}
      <div id="shop_currency_row" className="flex gap-4 mb-4 text-xs font-semibold">
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-950/40 border border-indigo-500/20 rounded-lg text-indigo-200">
          <Coins className="w-4 h-4 text-indigo-400" />
          <span>Bytes Available: {score.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-950/40 border border-purple-500/20 rounded-lg text-purple-200">
          <Bot className="w-4 h-4 text-purple-400" />
          <span>PR Approvals: {prApprovals} Ticket(s)</span>
        </div>
      </div>

      {/* SHOP CARDS LIST GRID */}
      <div id="shop_cards_grid" className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
        {filteredUpgrades.map((up) => {
          const finished = isMaxLevel(up);
          const needsTickets = up.category === "autobuyers"; // legendary AI helpers use PR Tickets
          const canAfford = needsTickets ? prApprovals >= up.cost : score >= up.cost;

          // Compute sub-tier names for graphic level representation description
          let dynamicDescription = up.description;
          if (up.id === "graphics_tier") {
            if (up.level === 0) dynamicDescription = "Unlocks: TIER 1 CRT Terminal styling";
            else if (up.level === 1) dynamicDescription = "Unlocks: TIER 2 Pixel Arcade sprites";
            else if (up.level === 2) dynamicDescription = "Unlocks: TIER 3 Cyber Grid holograms";
            else if (up.level === 3) dynamicDescription = "Unlocks: TIER 4 Glassmorphism premium framework";
            else dynamicDescription = "STABLE: Visual suite at absolute peak optimization.";
          }

          if (up.id === "audio_tier") {
            if (up.level === 0) dynamicDescription = "Unlocks: TIER 1 Sound Synth chip blips";
            else if (up.level === 1) dynamicDescription = "Unlocks: TIER 2 Ambient chiptune soundtrack generator";
            else dynamicDescription = "STABLE: Audio processors fully configured.";
          }

          return (
            <div
              key={up.id}
              id={`shop_card_${up.id}`}
              className={`p-4 rounded-xl border flex flex-col justify-between transition-all duration-300 ${
                finished
                  ? "bg-slate-900/20 border-slate-800/40 opacity-75"
                  : !canAfford
                  ? "bg-slate-900/40 border-white/5 opacity-80"
                  : "bg-slate-800/40 hover:bg-slate-800/70 border-white/10 hover:border-indigo-500/30 shadow-lg shadow-black/5"
              }`}
            >
              <div className="flex gap-3">
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                    finished
                      ? "bg-slate-800/40"
                      : needsTickets
                      ? "bg-purple-950/50 border border-purple-500/20 text-purple-400"
                      : "bg-indigo-950/50 border border-indigo-500/20 text-indigo-400"
                  }`}
                >
                  {getUpgradeIcon(up.category)}
                </div>

                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-sm text-slate-100 leading-tight">
                      {up.name}
                    </h3>
                    <span className="text-[10px] font-mono font-semibold bg-white/5 text-slate-400 px-2 py-0.5 rounded-full select-none">
                      LVL {up.level}
                    </span>
                  </div>
                  <p className="text-slate-400 text-xs mt-1 leading-normal">
                    {dynamicDescription}
                  </p>
                </div>
              </div>

              {/* PURCHASE AREA ROW */}
              <div className="mt-4 flex justify-between items-center bg-black/15 p-2 rounded-lg">
                <div className="flex flex-col">
                  <span className="text-[9px] uppercase tracking-wider text-slate-500 select-none">
                    Investment Cost
                  </span>
                  <div className="flex items-center gap-1">
                    <span
                      className={`text-sm font-extrabold ${finished ? "text-slate-500 line-through" : "text-slate-200"}`}
                    >
                      {finished
                        ? "INSTALLED"
                        : up.cost.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </span>
                    {!finished && (
                      <span className="text-[9px] text-zinc-400 font-semibold uppercase">
                        {needsTickets ? "PR Approved" : "Bytes"}
                      </span>
                    )}
                  </div>
                </div>

                {finished ? (
                  <button
                    disabled
                    className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-500 bg-slate-900/40 flex items-center gap-1 cursor-default select-none"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    MAX
                  </button>
                ) : (
                  <button
                    onClick={() => onBuyUpgrade(up.id)}
                    disabled={!canAfford}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1 ${
                      canAfford
                        ? needsTickets
                          ? "bg-purple-600 text-white hover:bg-purple-500 hover:shadow-md hover:shadow-purple-500/20 active:scale-95"
                          : "bg-indigo-600 text-white hover:bg-indigo-500 hover:shadow-md hover:shadow-indigo-500/20 active:scale-95"
                        : "bg-white/5 text-slate-500 cursor-not-allowed border border-white/5"
                    }`}
                  >
                    UPGRADE
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
