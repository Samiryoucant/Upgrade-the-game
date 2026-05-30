/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  GraphicTier,
  AudioTier,
  Upgrade,
  PowerUp,
  SystemBug,
  Achievement,
  GameStateSummary
} from "./types";
import AudioEngine from "./components/AudioEngine";
import Console from "./components/Console";
import GameStageArena from "./components/GameStageArena";
import UpgraderShop from "./components/UpgraderShop";
import {
  Sparkles,
  Bot,
  BrainCircuit,
  Settings,
  RefreshCw,
  Award,
  Terminal,
  Activity,
  Github,
  VolumeX,
  Volume2,
  Bug,
  Laptop,
  Cpu
} from "lucide-react";

// Default initial upgrade parameters
const DEFAULT_UPGRADES: Upgrade[] = [
  {
    id: "graphics_tier",
    name: "Canvas Graphic Engine",
    description: "Configures stylesheets, modern themes, and dynamic graphics layers.",
    cost: 15,
    costMultiplier: 3.2,
    level: 0,
    maxLevel: 4,
    category: "graphics",
    effect: (level) => ({ special: `GraphicTier upgraded to Level ${level}` }),
  },
  {
    id: "audio_tier",
    name: "Web Sound Synth",
    description: "Configures Web Audio Synthesizer blips, error blorps, and chiptunes.",
    cost: 35,
    costMultiplier: 4.0,
    level: 0,
    maxLevel: 2,
    category: "audio",
    effect: (level) => ({ special: `AudioTier upgraded to Level ${level}` }),
  },
  {
    id: "semicolon_fixes",
    name: "Semicolon Optimization",
    description: "Removes unnecessary separators. Increases Byte yields per click.",
    cost: 10,
    costMultiplier: 1.45,
    level: 0,
    category: "mechanics",
    effect: (level) => ({ clickPower: 1 + level * 2.5 }),
  },
  {
    id: "compiler_loops",
    name: "Background Idle Thread",
    description: "Schedules automation processors. Standardizes idle Byte generation.",
    cost: 45,
    costMultiplier: 1.55,
    level: 0,
    category: "mechanics",
    effect: (level) => ({ idlePower: level * 1.5 }),
  },
  {
    id: "bug_repeller",
    name: "Integrator Linter",
    description: "Warns about memory issues. Deals automatic damage per second to System Bugs.",
    cost: 100,
    costMultiplier: 1.7,
    level: 0,
    category: "mechanics",
    effect: (level) => ({ special: `Deals ${level * 2} Damage per second to bugs` }),
  },
  {
    id: "gemini_assistant_jr",
    name: "Gemini Junior Dev AI",
    description: "Hires a server-side AI agent to write modules. Huge passive generations.",
    cost: 1, // Uses PR tickets
    costMultiplier: 2.0,
    level: 0,
    category: "autobuyers",
    effect: (level) => ({ idlePower: level * 12 }),
  },
  {
    id: "gemini_assistant_sr",
    name: "Gemini Systems Architect",
    description: "Consults an advanced AI architect. Massive click yields.",
    cost: 3, // Uses PR tickets
    costMultiplier: 2.5,
    level: 0,
    category: "autobuyers",
    effect: (level) => ({ clickPower: level * 20 }),
  }
];

// Achievements definition list
const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: "ach_first_click",
    title: "Semicolon Inserted",
    description: "Manually compiled code and earned your first Byte.",
    unlocked: false,
    condition: (s) => s.totalScoreEarned >= 1,
  },
  {
    id: "ach_graphics_1",
    title: "Hello World CRT",
    description: "Upgraded graphics to TIER 1 Terminal CRT.",
    unlocked: false,
    condition: (s) => s.graphicTier !== GraphicTier.TIER_0_ASCII,
  },
  {
    id: "ach_sound_1",
    title: "Now with Sound!",
    description: "Mounted Web Audio synth and enabled click blips.",
    unlocked: false,
    condition: (s) => s.audioTier !== AudioTier.TIER_0_MUTED,
  },
  {
    id: "ach_first_bug",
    title: "Bug Squasher",
    description: "Encountered and successfully squashed a System Bug.",
    unlocked: false,
    condition: (s) => s.bugsDestroyed >= 1,
  },
  {
    id: "ach_ai_hire",
    title: "AI Co-pilot Authorized",
    description: "Hired your very first Gemini AI developer assistant.",
    unlocked: false,
    condition: (s) => s.upgradesCount > 0, // checked custom in game loop
  },
  {
    id: "ach_tier_4",
    title: "Sleek Refactoring",
    description: "Unlocked the peak Tier 4 Glassmorphism render tier.",
    unlocked: false,
    condition: (s) => s.graphicTier === GraphicTier.TIER_4_GLASSMORPHISM,
  },
  {
    id: "ach_rich_dev",
    title: "Mega Venture Funding",
    description: "Accumulated 100,000 Bytes in your local repository.",
    unlocked: false,
    condition: (s) => s.totalScoreEarned >= 100000,
  }
];

export default function App() {
  // Game currencies/stats
  const [score, setScore] = useState<number>(0);
  const [totalScoreEarned, setTotalScoreEarned] = useState<number>(0);
  const [prApprovals, setPrApprovals] = useState<number>(0);
  const [bugsDestroyed, setBugsDestroyed] = useState<number>(0);

  // Upgrade level lists
  const [upgrades, setUpgrades] = useState<Upgrade[]>(DEFAULT_UPGRADES);
  const [graphicTier, setGraphicTier] = useState<GraphicTier>(GraphicTier.TIER_0_ASCII);
  const [audioTier, setAudioTier] = useState<AudioTier>(AudioTier.TIER_0_MUTED);

  // Active status conditions
  const [currentBug, setCurrentBug] = useState<SystemBug | null>(null);
  const [activePowerup, setActivePowerup] = useState<PowerUp | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);

  // Console log entries
  const [logs, setLogs] = useState<string[]>([
    "INITIALIZING CORE SANDBOX COMPILER...",
    "WARNING: UI Styles missing. Rendering index using default barebones ASCII.",
    "Click the click block below, or buy 'Canvas Graphic Engine' upgrades to configure layouts step-by-step!",
  ]);

  // AI center status
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiReport, setAiReport] = useState<{
    title: string;
    logLines: string[];
    patchNotes: string;
    isFallback: boolean;
  } | null>(null);

  // Toast Notification systems
  const [toast, setToast] = useState<{ id: string; title: string; desc: string } | null>(null);

  // Performance & RAM optimizer state (default true on mobile, persistence enabled)
  const [isBatterySaver, setIsBatterySaver] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("compile_upgrader_battery_saver");
      if (saved !== null) {
        return saved === "true";
      }
      const userAgent = window.navigator?.userAgent || "";
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
      return isMobile;
    } catch (e) {
      return false;
    }
  });

  // Keep saved battery saver mode synchronized
  useEffect(() => {
    try {
      localStorage.setItem("compile_upgrader_battery_saver", String(isBatterySaver));
    } catch (e) {}
  }, [isBatterySaver]);

  // Calculate parameters based on upgrade levels
  const getClickPower = useCallback(() => {
    let base = 1;
    // Add Semicolon modifications
    const semiUpgrade = upgrades.find((u) => u.id === "semicolon_fixes");
    if (semiUpgrade) {
      const clickBonus = semiUpgrade.effect(semiUpgrade.level).clickPower || 0;
      base += clickBonus;
    }
    // Add Gemini Sr builder bonus
    const srUpgrade = upgrades.find((u) => u.id === "gemini_assistant_sr");
    if (srUpgrade) {
      const helperBonus = srUpgrade.effect(srUpgrade.level).clickPower || 0;
      base += helperBonus;
    }
    return base;
  }, [upgrades]);

  const getIdlePower = useCallback(() => {
    let base = 0;
    // Add active background compilations
    const idleUpgrade = upgrades.find((u) => u.id === "compiler_loops");
    if (idleUpgrade) {
      const idleBonus = idleUpgrade.effect(idleUpgrade.level).idlePower || 0;
      base += idleBonus;
    }
    // Add Gemini Jr assistant dev bonus
    const jrUpgrade = upgrades.find((u) => u.id === "gemini_assistant_jr");
    if (jrUpgrade) {
      const helperBonus = jrUpgrade.effect(jrUpgrade.level).idlePower || 0;
      base += helperBonus;
    }
    return base;
  }, [upgrades]);

  const getBugLinterDamage = useCallback(() => {
    const linterUpgrade = upgrades.find((u) => u.id === "bug_repeller");
    if (linterUpgrade) {
      return linterUpgrade.level * 2.5; // Deals level * 2.5 HP per second
    }
    return 0;
  }, [upgrades]);

  // Push news to system log console
  const addLog = useCallback((message: string) => {
    setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`].slice(isBatterySaver ? -12 : -45));
  }, [isBatterySaver]);

  // Show small visual achievement toaster
  const showToast = useCallback((title: string, desc: string) => {
    setToast({ id: Date.now().toString(), title, desc });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  // 1. Initial State Reload Load state on startup
  useEffect(() => {
    try {
      const saved = localStorage.getItem("compile_upgrader_save");
      if (saved) {
        const data = JSON.parse(saved);
        if (data.score !== undefined) setScore(data.score);
        if (data.totalScoreEarned !== undefined) setTotalScoreEarned(data.totalScoreEarned);
        if (data.prApprovals !== undefined) setPrApprovals(data.prApprovals);
        if (data.bugsDestroyed !== undefined) setBugsDestroyed(data.bugsDestroyed);
        if (data.graphicTier !== undefined) setGraphicTier(data.graphicTier);
        if (data.audioTier !== undefined) {
          setAudioTier(data.audioTier);
          AudioEngine.setAudioTier(data.audioTier);
        }
        if (data.upgrades !== undefined) {
          // Merge levels safely from storage
          setUpgrades((prev) =>
            prev.map((up) => {
              const matched = data.upgrades.find((su: any) => su.id === up.id);
              return matched ? { ...up, level: matched.level, cost: matched.cost } : up;
            })
          );
        }
        if (data.achievements !== undefined) {
          setAchievements((prev) =>
            prev.map((ach) => {
              const matched = data.achievements.find((sa: any) => sa.id === ach.id);
              return matched ? { ...ach, unlocked: matched.unlocked } : ach;
            })
          );
        }
        addLog("RESTORING ACTIVE GAMEPLAY METRICS FROM REPOSITORY.");
      }
    } catch (e) {
      console.warn("Storage fetch crashed, starting fresh:", e);
    }
  }, [addLog]);

  // Periodic Save routine
  useEffect(() => {
    const backupInterval = setInterval(() => {
      const dump = {
        score,
        totalScoreEarned,
        prApprovals,
        bugsDestroyed,
        graphicTier,
        audioTier,
        upgrades: upgrades.map((u) => ({ id: u.id, level: u.level, cost: u.cost })),
        achievements: achievements.map((a) => ({ id: a.id, unlocked: a.unlocked })),
      };
      localStorage.setItem("compile_upgrader_save", JSON.stringify(dump));
    }, 10000);
    return () => clearInterval(backupInterval);
  }, [score, totalScoreEarned, prApprovals, bugsDestroyed, graphicTier, audioTier, upgrades, achievements]);

  // Manual code compiler click
  const handleManualCompile = (e: React.MouseEvent<HTMLButtonElement>) => {
    AudioEngine.playClick();

    let multiplier = 1.0;
    if (activePowerup && activePowerup.type === "clickMultiplier") {
      multiplier = activePowerup.multiplier;
    }

    const value = getClickPower() * multiplier;
    setScore((p) => p + value);
    setTotalScoreEarned((p) => p + value);

    // Minor visual ticks on click based on level
    if (graphicTier !== GraphicTier.TIER_0_ASCII && Math.random() < 0.2) {
      const clickQuotes = [
        "Allocated block indices...",
        "Compiled token parameters.",
        "Refactoring loop dependencies.",
        "Pushed branch commit to origin.",
      ];
      addLog(clickQuotes[Math.floor(Math.random() * clickQuotes.length)]);
    }
  };

  // Stomp / Attack active bugs
  const handleStompBug = (damage: number) => {
    if (!currentBug) return;
    AudioEngine.playBugStomp();

    let multiplier = 1.0;
    if (activePowerup && activePowerup.type === "bugCritical") {
      multiplier = activePowerup.multiplier;
    }

    const finalDamage = damage * multiplier;
    const remaining = Math.max(0, currentBug.currentHealth - finalDamage);

    if (remaining <= 0) {
      // Clear Bug & reward items
      AudioEngine.playAchievementFanfare();
      setBugsDestroyed((prev) => prev + 1);
      setScore((p) => p + currentBug.rewardBytes);
      setPrApprovals((p) => p + currentBug.rewardTickets);

      addLog(
        `SUCCESS: Squashed Bug '${currentBug.name}' completely! Earned +${currentBug.rewardBytes} Bytes and +${currentBug.rewardTickets} PR approval ticket(s).`
      );
      setCurrentBug(null);
    } else {
      setCurrentBug({ ...currentBug, currentHealth: remaining });
    }
  };

  // 2. CORE TICK INTERVAL GAMEPLAY LOOP - Handles passive generations, background linters, powerups ticking down, system bug invasions
  useEffect(() => {
    const tickMs = isBatterySaver ? 500 : 100;
    const loopInterval = setInterval(() => {
      // Background generations (Idle)
      let multiplier = 1.0;
      if (activePowerup && activePowerup.type === "autoMultiplier") {
        multiplier = activePowerup.multiplier;
      }

      // Compute and apply passive income (halved if system bugs are invading)
      const passiveRaw = getIdlePower();
      const actualPassive = currentBug ? passiveRaw * 0.4 : passiveRaw;
      const tickGeneration = (actualPassive * multiplier) * (tickMs / 1000);

      if (tickGeneration > 0) {
        setScore((p) => p + tickGeneration);
        setTotalScoreEarned((p) => p + tickGeneration);
      }

      // Handle active linter damage to bugs
      const linterDps = getBugLinterDamage();
      if (currentBug && linterDps > 0) {
        const tickDamage = linterDps * (tickMs / 1000);
        const remaining = Math.max(0, currentBug.currentHealth - tickDamage);
        if (remaining <= 0) {
          AudioEngine.playAchievementFanfare();
          setBugsDestroyed((prev) => prev + 1);
          setScore((p) => p + currentBug.rewardBytes);
          setPrApprovals((p) => p + currentBug.rewardTickets);
          addLog(`LINTER PROCESS: Autonmously squashed '${currentBug.name}' system bug!`);
          setCurrentBug(null);
        } else {
          setCurrentBug((prev) => (prev ? { ...prev, currentHealth: remaining } : null));
        }
      }

      // Ticking down powerups
      if (activePowerup) {
        setActivePowerup((prev) => {
          if (!prev) return null;
          const nextMs = prev.msRemaining - tickMs;
          if (nextMs <= 0) {
            addLog(`RESTORE STATUS: Buff '${prev.name}' expired.`);
            return null;
          }
          return { ...prev, msRemaining: nextMs };
        });
      }

      // Check System Bug Invasion Spawns
      const spawnChance = isBatterySaver ? 0.035 : 0.0075;
      if (!currentBug && totalScoreEarned >= 80 && Math.random() < spawnChance) {
        const bugTypes = [
          { name: "Semicolon Typology Overload", hp: 35, severity: "Minor" as const, rewardB: 120, rewardT: 1 },
          { name: "Major Memory Thread Lock", hp: 110, severity: "Major" as const, rewardB: 350, rewardT: 1 },
          { name: "Infinite Rendering Stack Leak", hp: 250, severity: "Critical" as const, rewardB: 850, rewardT: 2 },
          { name: "CRITICAL COMPILER PANIC", hp: 500, severity: "FATAL" as const, rewardB: 2000, rewardT: 3 },
        ];

        // Choose random bug appropriate to current statistics
        let index = 0;
        if (totalScoreEarned > 15000) index = Math.floor(Math.random() * 4);
        else if (totalScoreEarned > 3000) index = Math.floor(Math.random() * 3);
        else if (totalScoreEarned > 400) index = Math.floor(Math.random() * 2);

        const chosen = bugTypes[index];
        const newBug: SystemBug = {
          id: Date.now().toString(),
          name: chosen.name,
          maxHealth: chosen.hp,
          currentHealth: chosen.hp,
          severity: chosen.severity,
          spawnTime: Date.now(),
          rewardBytes: chosen.rewardB,
          rewardTickets: chosen.rewardT,
        };

        setCurrentBug(newBug);
        addLog(`ALERT: ⚠️ Active Bug encountered: '${chosen.name}'. Dev speed degraded by 60% until squished!`);
      }
    }, tickMs);

    return () => clearInterval(loopInterval);
  }, [getIdlePower, getBugLinterDamage, currentBug, activePowerup, totalScoreEarned, addLog, isBatterySaver]);

  // 3. ACHIEVEMENTS TRIGGER VALIDATION
  useEffect(() => {
    const stateSummary: GameStateSummary = {
      score,
      totalScoreEarned,
      clickPower: getClickPower(),
      idlePower: getIdlePower(),
      bugsDestroyed,
      prApprovals,
      graphicTier,
      audioTier,
      upgradesCount: upgrades.filter((u) => u.category === "autobuyers" && u.level > 0).length,
    };

    setAchievements((prev) =>
      prev.map((ach) => {
        if (!ach.unlocked && ach.condition(stateSummary)) {
          AudioEngine.playAchievementFanfare();
          showToast(`🏆 Achievement: ${ach.title}`, ach.description);
          addLog(`UNLOCKED SYSTEM AWARD: ${ach.title.toUpperCase()} // ${ach.description}`);
          return { ...ach, unlocked: true };
        }
        return ach;
      })
    );
  }, [score, totalScoreEarned, getClickPower, getIdlePower, bugsDestroyed, prApprovals, graphicTier, audioTier, upgrades, showToast, addLog]);

  // Handle shopping purchases
  const handleBuyUpgrade = (id: string) => {
    setUpgrades((prev) =>
      prev.map((up) => {
        if (up.id !== id) return up;

        const needsTickets = up.category === "autobuyers";
        const currentCurrency = needsTickets ? prApprovals : score;

        if (currentCurrency < up.cost) {
          addLog(`ERROR: Insufficient funds to compile '${up.name}'.`);
          return up;
        }

        // Deduct values
        if (needsTickets) {
          setPrApprovals((prevCur) => prevCur - up.cost);
        } else {
          setScore((prevCur) => prevCur - up.cost);
        }

        const nextLevel = up.level + 1;
        const nextCost = Math.round(up.cost * up.costMultiplier);

        // Actions triggered by specific level up jumps
        if (up.id === "graphics_tier") {
          const graphicLevels = [
            GraphicTier.TIER_0_ASCII,
            GraphicTier.TIER_1_TERMINAL,
            GraphicTier.TIER_2_ARCADE,
            GraphicTier.TIER_3_CYBERPUNK,
            GraphicTier.TIER_4_GLASSMORPHISM,
          ];
          const chosenTier = graphicLevels[nextLevel] || GraphicTier.TIER_4_GLASSMORPHISM;
          setGraphicTier(chosenTier);
          addLog(`SYSTEM LOG: Expanded GUI Frame renderer to level ${nextLevel} (${chosenTier}).`);
        }

        if (up.id === "audio_tier") {
          const audioLevels = [
            AudioTier.TIER_0_MUTED,
            AudioTier.TIER_1_CLICK_BEEPS,
            AudioTier.TIER_2_RETRO_MUSIC,
          ];
          const chosenAudio = audioLevels[nextLevel] || AudioTier.TIER_2_RETRO_MUSIC;
          setAudioTier(chosenAudio);
          AudioEngine.setAudioTier(chosenAudio);
          addLog(`SYSTEM LOG: Switched synthesizer card drivers to level ${nextLevel} (${chosenAudio}).`);
        }

        AudioEngine.playUpgradeSound();
        addLog(`DEVELOPMENT: Installed upgrade '${up.name}' to level ${nextLevel}. Cost multiplier applied.`);

        return {
          ...up,
          level: nextLevel,
          cost: nextCost,
        };
      })
    );
  };

  // Consultation of AI optimization assistant server route
  const handleConsultAiCopilot = async () => {
    if (isAiLoading) return;
    setIsAiLoading(true);
    addLog("AI ORACLE: Loading server-side optimize models...");

    try {
      const response = await fetch("/api/game/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentLevel: upgrades.reduce((sum, u) => sum + u.level, 0),
          upgradesCount: upgrades.filter((u) => u.level > 0).length,
          theme: graphicTier,
          bugsDestroyed: bugsDestroyed,
          score: Math.round(score),
        }),
      });

      if (!response.ok) {
        throw new Error("Local api network request failed");
      }

      const data = await response.json();

      // Implement buff to state
      const durationMs = data.powerup.durationSeconds * 1000;
      const newPowerup: PowerUp = {
        name: data.powerup.name,
        description: data.powerup.description,
        type: data.powerup.type || "clickMultiplier",
        multiplier: data.powerup.multiplier || 2.0,
        durationMs: durationMs,
        msRemaining: durationMs,
      };

      setActivePowerup(newPowerup);
      setAiReport({
        title: data.title,
        logLines: data.logLines || [],
        patchNotes: data.patchNotes,
        isFallback: data.isFallback,
      });

      AudioEngine.playAchievementFanfare();
      addLog(`AI RESOLUTION: Activated temporary optimizer [${newPowerup.name}] x${newPowerup.multiplier}!`);
    } catch (err: any) {
      console.error(err);
      addLog("AI ORACLE: Engine routing connection timed out. Restarting micro-server compiler mock thread.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Console terminal CLI inputs
  const handleTerminalCommand = (rawCmd: string) => {
    const cmdClean = rawCmd.toLowerCase().trim();
    let resMsg = "";
    let ok = true;

    // Split for parameters
    const args = cmdClean.split(" ");
    const primary = args[0];

    if (primary === "help") {
      resMsg = "AVAILABLE RUNTIMES:\n - compile: Manually earn a cycle byte\n - debug: Strike an active bug\n - stats: Logs central repository details\n - clear: Purge system logs\n - cheat:semicolon: Earn +150 bytes\n - cheat:gemini: Display ASCII core";
    } else if (primary === "compile") {
      handleManualCompile({ clientX: 200, clientY: 200 } as any);
      resMsg = "Compiling source frame standard cycle...";
    } else if (primary === "debug") {
      if (currentBug) {
        handleStompBug(getClickPower());
        resMsg = `DEBUG COMMITTED: Dealt ${getClickPower()} Stomp points to active Bug.`;
      } else {
        resMsg = "NO ACTIVE SYSTEM BUG FOUND TO COMPRESS.";
        ok = false;
      }
    } else if (primary === "stats") {
      resMsg = `--- SANDBOX STATE SUMMARY --- \n - Total Gained: ${totalScoreEarned.toFixed(0)} Bytes\n - Current Balance: ${score.toFixed(0)} Bytes\n - Active Level Click: ${getClickPower().toFixed(1)} CP\n - Active Level Idle: ${getIdlePower().toFixed(1)} Bytes/s\n - Bug Repell Rate: ${getBugLinterDamage()} HP/s\n - Total Defeated Bug: ${bugsDestroyed}`;
    } else if (primary === "clear") {
      setLogs(["STREAMS DIAGNOSTIC CLEARED."]);
      return { output: "Purged screen logs", success: true };
    } else if (cmdClean === "cheat:semicolon") {
      if (graphicTier === GraphicTier.TIER_0_ASCII) {
        resMsg = "COMPILE FAILED: Cheat code functions require CSS graphic adapters (TIER 1+).";
        ok = false;
      } else {
        setScore((p) => p + 150);
        setTotalScoreEarned((p) => p + 150);
        resMsg = "SUCCESS: Cheat semicolon resolved! +150 Bytes unlocked of core branch.";
      }
    } else if (cmdClean === "cheat:gemini") {
      resMsg = "      .---. \n     /     \\ \n    \\\\     //\n     \\\\   //  < GEMINI CORE ONLINE > \n      '---'   \n[BUFF ATTACHED]: Activated 2x system speed boost!";
      const durationMs = 30 * 1000;
      setActivePowerup({
        name: "Gemini Cheat Mode",
        description: "Harnesses raw developer cheat parameters",
        type: "clickMultiplier",
        multiplier: 2.0,
        durationMs: durationMs,
        msRemaining: durationMs,
      });
    } else {
      resMsg = `COMMAND NOT RECOGNIZED: '${primary}'. Type 'help' to observe systems list.`;
      ok = false;
    }

    addLog(resMsg);
    return { output: resMsg, success: ok };
  };

  // Reset core save back to default
  const handleResetHard = () => {
    if (confirm("Are you sure you want to delete all repository commits and wipe progress?")) {
      localStorage.removeItem("compile_upgrader_save");
      window.location.reload();
    }
  };

  // Active theme properties based on Graphic Level
  let bgStyles = "bg-neutral-100 text-neutral-900 font-serif";
  let contentFrame = "max-w-4xl mx-auto p-4 bg-white border border-black my-8";

  if (graphicTier !== GraphicTier.TIER_0_ASCII) {
    if (graphicTier === GraphicTier.TIER_1_TERMINAL) {
      bgStyles = "bg-neutral-950 text-emerald-400 font-mono";
      contentFrame = "max-w-5xl mx-auto p-6 bg-black border border-emerald-900 shadow-md md:my-10 terminal-crt-screen";
    } else if (graphicTier === GraphicTier.TIER_2_ARCADE) {
      bgStyles = "bg-gray-900 text-white font-sans";
      contentFrame = "max-w-5xl mx-auto p-6 bg-blue-950 border-4 border-yellow-400 md:my-10";
    } else if (graphicTier === GraphicTier.TIER_3_CYBERPUNK) {
      bgStyles = "bg-zinc-950 text-cyan-200 font-mono";
      contentFrame = "max-w-5xl mx-auto p-6 bg-zinc-900/80 border-2 border-fuchsia-500 shadow-xl md:my-10";
    } else {
      bgStyles = "bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950 text-slate-100 font-sans min-h-screen";
      contentFrame = "max-w-6xl mx-auto p-6 md:p-8 bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl md:my-12 shadow-2xl relative z-10";
    }
  }

  return (
    <div className={`min-h-screen leading-relaxed transition-all duration-500 select-none ${bgStyles}`}>
      <div className={contentFrame}>
        {/* ==================== TIER 0: BAREBONES GREETING BAR ==================== */}
        {graphicTier === GraphicTier.TIER_0_ASCII ? (
          <div>
            <h1 className="text-3xl font-bold uppercase tracking-tight">UPGRADE THE GAME</h1>
            <p className="my-1 text-sm border-b border-black pb-2">
              Status: Barebones ascii level active. Earn bytes to buy 'Canvas Graphic Engine' upgrades to configure layouts!
            </p>
          </div>
        ) : (
          /* ==================== STYLED BEAUTIFUL NAVIGATION HEADER ==================== */
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
                <Laptop className="w-5.5 h-5.5" />
              </div>
              <div className="flex flex-col">
                <h1 className="text-xl md:text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-400 bg-clip-text text-transparent">
                  Upgrade The Game
                </h1>
                <p className="text-xs text-slate-400 font-medium">
                  Refactor Graphic Tiers, Sound Synths & Automation loops in real-time
                </p>
              </div>
            </div>

            {/* TOP ACTIONS HUD */}
            <div className="flex items-center gap-3">
              <button
                id="optimize_toggle_btn"
                onClick={() => {
                  setIsBatterySaver((p) => !p);
                  addLog(
                    `OPTIMIZER: ${
                      !isBatterySaver
                        ? "Battery Saver & Low RAM optimization activated! CPU processes reduced."
                        : "Advanced animated interfaces and full particle grids restored."
                    }`
                  );
                }}
                className={`px-3 py-1.5 border rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
                  isBatterySaver
                    ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-400 hover:bg-emerald-950/60 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                    : "bg-slate-800/40 border-white/10 hover:border-indigo-500 text-slate-300 hover:bg-slate-800/80"
                }`}
                title={isBatterySaver ? "Deactivate Phone Optimization Mode" : "Activate Phone Optimization Mode (saves battery & RAM on cheap devices)"}
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>{isBatterySaver ? "Low-RAM Mode: ON" : "Optimize RAM/Phone"}</span>
              </button>

              {audioTier !== AudioTier.TIER_0_MUTED ? (
                <button
                  id="mute_toggle_btn"
                  onClick={() => {
                    setAudioTier(AudioTier.TIER_0_MUTED);
                    AudioEngine.setAudioTier(AudioTier.TIER_0_MUTED);
                    addLog("AUDIO CONFIGURE: Synthesizer muted.");
                  }}
                  className="p-2 bg-slate-800/40 border border-white/10 hover:border-indigo-500 rounded-lg text-emerald-400 cursor-pointer transition-colors"
                  title="Mute Synthesizer"
                >
                  <Volume2 className="w-4 h-4 animate-pulse" />
                </button>
              ) : (
                <button
                  id="unmute_toggle_btn"
                  disabled={upgrades.find((u) => u.id === "audio_tier")?.level === 0}
                  onClick={() => {
                    const upgrade = upgrades.find((u) => u.id === "audio_tier");
                    if (upgrade && upgrade.level > 0) {
                      setAudioTier(AudioTier.TIER_1_CLICK_BEEPS);
                      AudioEngine.setAudioTier(AudioTier.TIER_1_CLICK_BEEPS);
                      addLog("AUDIO CONFIGURE: Synthesizers activated!");
                    }
                  }}
                  className={`p-2 bg-slate-800/20 border rounded-lg text-slate-500 cursor-pointer ${
                    upgrades.find((u) => u.id === "audio_tier")?.level === 0
                      ? "opacity-30 cursor-not-allowed border-dashed border-white/5"
                      : "hover:border-indigo-500 border-white/10 text-slate-300"
                  }`}
                  title="Sound Synth locked. Unlocked in Shop!"
                >
                  <VolumeX className="w-4 h-4" />
                </button>
              )}

              <button
                id="reset_hard_btn"
                onClick={handleResetHard}
                className="px-3 py-1.5 bg-rose-950/20 border border-rose-500/20 hover:bg-rose-950/40 text-rose-300 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5"
                title="Wipe active save"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Wipe Save
              </button>
            </div>
          </div>
        )}

        {/* CORE APPLICATION GRID DIVISION */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT WING: THE ACTIVE PLAY SCREEN & INVENTORY */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* 1. Playing stage block */}
            <GameStageArena
              graphicTier={graphicTier}
              score={score}
              clickPower={getClickPower()}
              currentBug={currentBug}
              onStompBug={handleStompBug}
              onManualCompile={handleManualCompile}
              activeMultiplier={activePowerup ? activePowerup.multiplier : 1.0}
              activePowerupName={activePowerup?.name}
              isBatterySaver={isBatterySaver}
            />

            {/* 2. Interactive scroll logs */}
            <Console
              graphicTier={graphicTier}
              logs={logs}
              onCommand={handleTerminalCommand}
            />
          </div>

          {/* RIGHT WING: UPGRADES AND AI DEV MODULES */}
          <div className="lg:col-span-5 flex flex-col gap-6 h-full">
            {/* 3. Upgrades Store */}
            {graphicTier === GraphicTier.TIER_0_ASCII ? (
              <div id="raw_ascii_upgrades" className="border border-black p-4 bg-white text-black text-xs">
                <h3 className="font-bold text-sm uppercase mb-2 border-b border-black pb-1">COMPILER SHOP SHEET:</h3>
                {upgrades.map((up) => {
                  const isMax = up.id === "graphics_tier" ? up.level >= 4 : up.id === "audio_tier" ? up.level >= 2 : false;
                  return (
                    <div key={up.id} id={`ascii_up_${up.id}`} className="my-3 flex justify-between items-center border p-2 bg-neutral-50 border-black">
                      <div>
                        <div className="font-bold">{up.name} (LVL {up.level})</div>
                        <div className="text-gray-500">{up.description}</div>
                        <div className="font-semibold text-[11px] mt-1">Cost: {up.cost} Bytes</div>
                      </div>
                      {isMax ? (
                        <span className="text-neutral-500 font-bold uppercase">MAX</span>
                      ) : (
                        <button
                          onClick={() => handleBuyUpgrade(up.id)}
                          disabled={score < up.cost}
                          className="border border-black px-3 py-1 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed bg-white"
                        >
                          BUY UPGRADE
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className={`p-4 md:p-6 rounded-2xl border ${
                graphicTier === GraphicTier.TIER_1_TERMINAL
                  ? "bg-black border-emerald-900"
                  : graphicTier === GraphicTier.TIER_2_ARCADE
                  ? "bg-blue-950 border-yellow-400 border-2"
                  : graphicTier === GraphicTier.TIER_3_CYBERPUNK
                  ? "bg-zinc-950 border-fuchsia-500"
                  : "bg-slate-900/40 backdrop-blur-lg border-white/10"
              }`}>
                <h2 className="font-semibold text-base text-slate-100 flex items-center gap-1.5 border-b border-white/10 pb-3 mb-4">
                  <Settings className="w-4.5 h-4.5 text-indigo-400" />
                  Engineering Repositories & Upgrades
                </h2>
                <UpgraderShop
                  score={score}
                  prApprovals={prApprovals}
                  upgrades={upgrades}
                  graphicTier={graphicTier}
                  audioTier={audioTier}
                  onBuyUpgrade={handleBuyUpgrade}
                />
              </div>
            )}

            {/* AI DEV ENGINE INTEGRATION - Locked for tier 0 ASCII to incentivize graphics upgrade */}
            {graphicTier !== GraphicTier.TIER_0_ASCII && (
              <div className={`p-4 md:p-6 rounded-2xl border ${
                graphicTier === GraphicTier.TIER_1_TERMINAL
                  ? "bg-black border-emerald-900"
                  : graphicTier === GraphicTier.TIER_2_ARCADE
                  ? "bg-blue-950 border-yellow-400 border-2"
                  : graphicTier === GraphicTier.TIER_3_CYBERPUNK
                  ? "bg-zinc-950 border-cyan-500"
                  : "bg-gradient-to-tr from-slate-900 via-indigo-950/20 to-slate-900 border-indigo-500/10"
              }`}>
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2">
                    <BrainCircuit className="w-5 h-5 text-purple-400 animate-pulse" />
                    <h3 className="font-bold text-sm text-slate-100 uppercase tracking-wider font-mono">
                      Gemini Optimizer Assistant
                    </h3>
                  </div>
                  <span className="text-[10px] bg-indigo-500/10 text-indigo-300 font-bold uppercase tracking-widest px-2 py-0.5 rounded-full select-none">
                    ONLINE
                  </span>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed mb-4 font-sans justify-center">
                  Consult Gemini to refactor core source branches! Triggers funny developer optimization analyses, terminal diagnostics outputs, and temporary speed-typing multiplier buffs.
                </p>

                <button
                  id="ask_ai_diagnostics_btn"
                  onClick={handleConsultAiCopilot}
                  disabled={isAiLoading}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer border ${
                    isAiLoading
                      ? "bg-white/5 text-slate-400 border-dashed border-white/5 cursor-not-allowed"
                      : "bg-purple-600 hover:bg-purple-500 text-white border-purple-500/20 hover:shadow-lg hover:shadow-purple-500/20 active:scale-[0.98]"
                  }`}
                >
                  <Activity className={`w-4 h-4 ${isAiLoading ? "animate-spin text-purple-400" : ""}`} />
                  {isAiLoading ? "CONSTRUCTING COMPILER TREE..." : "CONSULT AI CO-PILOT"}
                </button>

                {/* AI RESPONSES PREV PANEL */}
                {aiReport && (
                  <div className="mt-4 bg-black/35 rounded-xl border border-white/5 p-3 font-mono text-[11px] leading-relaxed relative animate-fadeIn">
                    <div className="flex justify-between text-[10px] text-fuchsia-400 border-b border-white/5 pb-1.5 mb-2 font-bold uppercase tracking-widest">
                      <span>🤖 {aiReport.title}</span>
                      <span>{aiReport.isFallback ? "PRESET" : "REAL-TIME"}</span>
                    </div>

                    <div className="space-y-1 mb-2 text-emerald-400/80">
                      {aiReport.logLines.map((line, lidx) => (
                        <div key={lidx}>&gt; {line}</div>
                      ))}
                    </div>

                    <p className="text-slate-300 italic font-sans text-xs border-t border-dashed border-white/5 pt-2 mt-2 leading-relaxed">
                      "{aiReport.patchNotes}"
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM ACHIEVEMENTS CAROUSEL (Locked for Graphic Level 0) */}
        {graphicTier !== GraphicTier.TIER_0_ASCII && (
          <div className="mt-8 border-t border-white/10 pt-6">
            <h3 className="font-bold text-sm text-slate-200 flex items-center gap-1.5 tracking-wider uppercase font-mono mb-4">
              <Award className="w-4.5 h-4.5 text-indigo-400" />
              Repository Accomplishments & Badges ({achievements.filter((a) => a.unlocked).length} / {achievements.length})
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {achievements.map((ach) => (
                <div
                  key={ach.id}
                  id={`ach_badge_${ach.id}`}
                  className={`p-3 rounded-xl border flex flex-col justify-between transition-all duration-300 ${
                    ach.unlocked
                      ? "bg-indigo-950/20 hover:bg-indigo-950/40 border-indigo-500/20"
                      : "bg-slate-900/10 border-white/5 opacity-40 select-none text-slate-500"
                  }`}
                >
                  <div>
                    <h4 className={`font-semibold text-xs leading-snug ${ach.unlocked ? "text-slate-100 font-medium" : ""}`}>
                      {ach.title}
                    </h4>
                    <p className="text-[10px] leading-normal text-slate-400 mt-1">
                      {ach.description}
                    </p>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-[9px] font-bold">
                    <span className={ach.unlocked ? "text-indigo-400" : "text-slate-500"}>
                      {ach.unlocked ? "UNLOCKED" : "LOCKED"}
                    </span>
                    <Award className={`w-3.5 h-3.5 ${ach.unlocked ? "text-indigo-400 animate-pulse" : "text-slate-500"}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* REPOSITORY CREDITS FOOTER */}
        <div className="mt-8 border-t border-white/5 pt-4 text-center text-[10px] font-mono text-zinc-500 select-none flex flex-wrap justify-between gap-2 items-center">
          <span>PROJECT STABILITY CODES: STABLE_BUILD</span>
          <span className="flex items-center gap-1">
            Build context: Client-Side Sandbox + Cloud Run Server-Side
          </span>
          <span>SYSTEM_TIME: {new Date().getFullYear()}</span>
        </div>
      </div>

      {/* FIXED FLOATING TOAST POPUPS */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            id="global_achievement_toast"
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 p-4 rounded-xl border border-indigo-500/30 bg-slate-900/95 shadow-xl flex items-start gap-3 max-w-sm"
          >
            <div className="w-9 h-9 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 shrink-0">
              <Award className="w-5 h-5 text-indigo-400 animate-pulse" />
            </div>

            <div className="flex-1">
              <h4 className="font-bold text-xs text-white uppercase tracking-wider">
                {toast.title}
              </h4>
              <p className="text-[11px] text-slate-300 mt-1 leading-normal">
                {toast.desc}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
