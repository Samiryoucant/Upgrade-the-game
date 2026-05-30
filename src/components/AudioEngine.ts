/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AudioTier } from "../types";

class AudioEngineSingleton {
  private ctx: AudioContext | null = null;
  private musicInterval: NodeJS.Timeout | null = null;
  private currentAudioTier: AudioTier = AudioTier.TIER_0_MUTED;
  private isMusicPlaying: boolean = false;
  private musicTempoMs: number = 240; // 8-bit chiptune tempo
  private musicStep: number = 0;

  // Simple retro scales for procedural sequencer
  private melodyNotes = [
    261.63, // C4
    293.66, // D4
    329.63, // E4
    349.23, // F4
    392.00, // G4
    440.00, // A4
    493.88, // B4
    523.25, // C5
  ];

  // Soft sci-fi neon background chords
  private chords = [
    [130.81, 164.81, 196.00], // C major triad
    [146.83, 174.61, 220.00], // D minor triad
    [164.81, 196.00, 246.94], // E minor triad
    [130.81, 164.81, 220.00], // A minor triad/inversion
  ];

  constructor() {
    // Keep initialized safe
  }

  initContext() {
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        this.ctx = new AudioCtxClass();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  suspendContext() {
    if (this.ctx && this.ctx.state === "running") {
      try {
        this.ctx.suspend();
      } catch (e) {
        // safe ignore
      }
    }
  }

  setAudioTier(tier: AudioTier) {
    this.currentAudioTier = tier;
    
    if (tier === AudioTier.TIER_0_MUTED) {
      this.stopMusic();
      this.suspendContext();
      return;
    }

    this.initContext();

    if (tier === AudioTier.TIER_2_RETRO_MUSIC) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  private playTone(freq: number, type: OscillatorType, duration: number, volume: number = 0.1, rampDown: boolean = true) {
    if (this.currentAudioTier === AudioTier.TIER_0_MUTED) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(volume, this.ctx.currentTime);
      if (rampDown) {
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
      }

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn("Could not play synthesized audio frame:", e);
    }
  }

  playClick() {
    if (this.currentAudioTier === AudioTier.TIER_0_MUTED) return;
    // Classic 8-bit jump/click: sound pitch slides upwards rapidly
    this.initContext();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(150, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch (e) {
      // safe fallback
    }
  }

  playBugStomp() {
    if (this.currentAudioTier === AudioTier.TIER_0_MUTED) return;
    // Splat/Explosion sound: downward white noise frequency sweep
    this.initContext();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(600, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.25);

      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.25);
    } catch (e) {
      // safe fallback
    }
  }

  playUpgradeSound() {
    if (this.currentAudioTier === AudioTier.TIER_0_MUTED) return;
    // Ascending arpeggio C major
    const notes = [261.63, 329.63, 392.00, 523.25];
    notes.forEach((freq, index) => {
      setTimeout(() => {
        this.playTone(freq, "triangle", 0.15, 0.08);
      }, index * 80);
    });
  }

  playAchievementFanfare() {
    if (this.currentAudioTier === AudioTier.TIER_0_MUTED) return;
    // Happy chord cascade
    const chords = [392.00, 440.00, 523.25, 659.25, 783.99]; // G, A, C, E, G
    chords.forEach((freq, index) => {
      setTimeout(() => {
        this.playTone(freq, index % 2 === 0 ? "sawtooth" : "triangle", 0.35, 0.05);
      }, index * 60);
    });
  }

  startMusic() {
    if (this.isMusicPlaying) return;
    this.isMusicPlaying = true;
    this.musicStep = 0;

    // Simple 8-bit loop ticking sequencer
    this.musicInterval = setInterval(() => {
      if (this.currentAudioTier !== AudioTier.TIER_2_RETRO_MUSIC) return;
      this.initContext();
      if (!this.ctx) return;

      const step = this.musicStep;
      this.musicStep = (this.musicStep + 1) % 16;

      // Bass drum sound simulator on beat 0, 4, 8, 12
      if (step % 4 === 0) {
        try {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(120, this.ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(20, this.ctx.currentTime + 0.15);
          gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.15);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start();
          osc.stop(this.ctx.currentTime + 0.15);
        } catch {}
      }

      // Simple algorithmic harmony
      if (step % 2 === 0) {
        const chordIndex = Math.floor(step / 4) % this.chords.length;
        const noteIndex = (step * 3 + chordIndex * 2) % this.melodyNotes.length;
        const melodyPitch = this.melodyNotes[noteIndex];

        // Soft, subtle square wave note
        this.playTone(melodyPitch, "triangle", 0.18, 0.02, true);
      }

      // Snare hiss (high-pass filter mock) on beats 8 and 14
      if (step === 4 || step === 12) {
        try {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(400, this.ctx.currentTime);
          osc.frequency.linearRampToValueAtTime(100, this.ctx.currentTime + 0.08);
          gain.gain.setValueAtTime(0.03, this.ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.08);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start();
          osc.stop(this.ctx.currentTime + 0.08);
        } catch {}
      }

    }, this.musicTempoMs);
  }

  stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const AudioEngine = new AudioEngineSingleton();
export default AudioEngine;
