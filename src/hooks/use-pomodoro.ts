"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  formatCountdown,
  getNextPomodoroPhase,
  getPhaseDurationSeconds,
  type PomodoroPhase,
} from "@/lib/utils/pomodoro";

const DEFAULT_DOCUMENT_TITLE = "Taskry — Minimalist Weekly Planner";
const FOCUS_AUDIO_SRC = "/audio/sparks.mp3";

function playCompletionChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    // Ignore audio errors when browser blocks autoplay
  }
}

/**
 * Drift-free Pomodoro countdown hook:
 * - Automatically starts Break when Focus ends (and Focus when Break ends).
 * - Loops /audio/sparks.mp3 continuously while Focus is running.
 */
export function usePomodoro(
  focusMinutes: number,
  breakMinutes: number,
  playMusic: boolean = true,
) {
  const [phase, setPhase] = useState<PomodoroPhase>("focus");
  const [isRunning, setIsRunning] = useState(false);
  const [customRemaining, setCustomRemaining] = useState<number | null>(null);
  const targetEndTimeRef = useRef<number | null>(null);
  const focusAudioRef = useRef<HTMLAudioElement | null>(null);

  const defaultPhaseSeconds = getPhaseDurationSeconds(
    phase,
    focusMinutes,
    breakMinutes,
  );
  const remainingSeconds = customRemaining ?? defaultPhaseSeconds;

  const ensureFocusAudio = useCallback((): HTMLAudioElement | null => {
    if (typeof window === "undefined" || typeof Audio === "undefined") {
      return null;
    }
    if (!focusAudioRef.current) {
      const audio = new Audio(FOCUS_AUDIO_SRC);
      audio.loop = true;
      focusAudioRef.current = audio;
    }
    return focusAudioRef.current;
  }, []);

  const stopFocusAudio = useCallback((resetPosition: boolean) => {
    const audio = focusAudioRef.current;
    if (!audio) return;
    audio.pause();
    if (resetPosition) {
      audio.currentTime = 0;
    }
  }, []);

  const start = useCallback(() => {
    const baseSeconds = customRemaining ?? defaultPhaseSeconds;
    const safeSeconds = baseSeconds > 0 ? baseSeconds : defaultPhaseSeconds;
    targetEndTimeRef.current = Date.now() + safeSeconds * 1000;
    setCustomRemaining(safeSeconds);
    setIsRunning(true);

    if (phase === "focus" && playMusic) {
      const audio = ensureFocusAudio();
      void audio?.play().catch(() => {});
    }
  }, [customRemaining, defaultPhaseSeconds, ensureFocusAudio, phase, playMusic]);

  const pause = useCallback(() => {
    if (targetEndTimeRef.current !== null) {
      const left = Math.max(
        0,
        Math.ceil((targetEndTimeRef.current - Date.now()) / 1000),
      );
      setCustomRemaining(left);
    }
    targetEndTimeRef.current = null;
    setIsRunning(false);
    stopFocusAudio(false);
  }, [stopFocusAudio]);

  const reset = useCallback(() => {
    targetEndTimeRef.current = null;
    setIsRunning(false);
    setCustomRemaining(null);
    stopFocusAudio(true);
  }, [stopFocusAudio]);

  const switchPhase = useCallback(
    (nextPhase: PomodoroPhase) => {
      targetEndTimeRef.current = null;
      setIsRunning(false);
      setPhase(nextPhase);
      setCustomRemaining(null);
      stopFocusAudio(true);
    },
    [stopFocusAudio],
  );

  // Keep Focus music synced with running state, phase transitions, & music preference
  useEffect(() => {
    if (isRunning && phase === "focus" && playMusic) {
      const audio = ensureFocusAudio();
      void audio?.play().catch(() => {});
    } else {
      stopFocusAudio(phase !== "focus" || !playMusic);
    }
  }, [isRunning, phase, playMusic, ensureFocusAudio, stopFocusAudio]);

  useEffect(() => {
    if (!isRunning) {
      window.document.title = DEFAULT_DOCUMENT_TITLE;
      return;
    }

    const tick = () => {
      if (targetEndTimeRef.current === null) return;
      const left = Math.max(
        0,
        Math.ceil((targetEndTimeRef.current - Date.now()) / 1000),
      );

      if (left <= 0) {
        const nextPhase = getNextPomodoroPhase(phase);
        const nextSeconds = getPhaseDurationSeconds(
          nextPhase,
          focusMinutes,
          breakMinutes,
        );
        targetEndTimeRef.current = Date.now() + nextSeconds * 1000;
        setPhase(nextPhase);
        setCustomRemaining(nextSeconds);
        playCompletionChime();
        toast.success(
          phase === "focus"
            ? "Focus session complete! Break started automatically."
            : "Break complete! Focus started automatically.",
        );
        return;
      }

      setCustomRemaining(left);
      const label = phase === "focus" ? "Focus" : "Break";
      window.document.title = `${formatCountdown(left)} • ${label} | Taskry`;
    };

    tick();
    const timerId = window.setInterval(tick, 250);
    return () => {
      window.clearInterval(timerId);
    };
  }, [isRunning, phase, focusMinutes, breakMinutes]);

  useEffect(() => {
    return () => {
      stopFocusAudio(true);
      window.document.title = DEFAULT_DOCUMENT_TITLE;
    };
  }, [stopFocusAudio]);

  return {
    phase,
    isRunning,
    remainingSeconds,
    formattedTime: formatCountdown(remainingSeconds),
    start,
    pause,
    reset,
    switchPhase,
  };
}
