/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum GraphicTier {
  TIER_0_ASCII = "TIER_0_ASCII",      // Barebones default HTML
  TIER_1_TERMINAL = "TIER_1_TERMINAL",  // Retro CRT Terminal layout
  TIER_2_ARCADE = "TIER_2_ARCADE",    // 8-Bit Nintendo/NES Style
  TIER_3_CYBERPUNK = "TIER_3_CYBERPUNK", // Neon tech theme
  TIER_4_GLASSMORPHISM = "TIER_4_GLASSMORPHISM" // Modern sleek web glass layout
}

export enum AudioTier {
  TIER_0_MUTED = "TIER_0_MUTED",
  TIER_1_CLICK_BEEPS = "TIER_1_CLICK_BEEPS",
  TIER_2_RETRO_MUSIC = "TIER_2_RETRO_MUSIC"
}

export interface Upgrade {
  id: string;
  name: string;
  description: string;
  cost: number;
  costMultiplier: number;
  level: number;
  maxLevel?: number;
  category: "graphics" | "audio" | "mechanics" | "autobuyers";
  effect: (level: number) => {
    multiplier?: number;
    clickPower?: number;
    idlePower?: number;
    special?: string;
  };
}

export interface PowerUp {
  name: string;
  description: string;
  type: "clickMultiplier" | "autoMultiplier" | "bugCritical";
  multiplier: number;
  durationMs: number;
  msRemaining: number;
}

export interface SystemBug {
  id: string;
  name: string;
  maxHealth: number;
  currentHealth: number;
  severity: "Minor" | "Major" | "Critical" | "FATAL";
  spawnTime: number;
  rewardBytes: number;
  rewardTickets: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  condition: (state: GameStateSummary) => boolean;
}

export interface GameStateSummary {
  score: number;
  totalScoreEarned: number;
  clickPower: number;
  idlePower: number;
  bugsDestroyed: number;
  prApprovals: number;
  graphicTier: GraphicTier;
  audioTier: AudioTier;
  upgradesCount: number;
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  angle: number;
  velocity: number;
  opacity: number;
  scale: number;
}
