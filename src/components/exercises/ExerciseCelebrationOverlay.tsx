import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import { useJiraState } from '../../context/JiraStateContext';
import {
  buildPassedModuleSnapshot,
  detectNewlyCompletedModules,
} from '../../utils/polishHelpers';

interface ConfettiPiece {
  id: number;
  leftPct: number;
  delayMs: number;
  durationMs: number;
  sizePx: number;
  color: string;
  driftPx: number;
  rotateDeg: number;
  shape: 'rect' | 'pill' | 'dot';
}

const CONFETTI_COLORS = [
  '#0052CC',
  '#2684FF',
  '#36B37E',
  '#4BCE97',
  '#FFAB00',
  '#6554C0',
  '#00B8D9',
];

function createConfettiBurst(seed: number): ConfettiPiece[] {
  const pieces: ConfettiPiece[] = [];
  const count = 40;
  for (let i = 0; i < count; i++) {
    // Deterministic lightweight spread across viewport
    const pseudo = ((i * 73 + seed * 31) % 100) / 100;
    const pseudo2 = ((i * 41 + seed * 17) % 100) / 100;
    const shapes: Array<'rect' | 'pill' | 'dot'> = ['rect', 'pill', 'dot'];

    pieces.push({
      id: i,
      leftPct: 6 + ((i / count) * 88) + (pseudo - 0.5) * 4,
      delayMs: Math.round(pseudo * 240),
      durationMs: Math.round(1250 + pseudo2 * 520),
      sizePx: i % 3 === 0 ? 7 : 9,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      driftPx: Math.round((pseudo2 - 0.5) * 140),
      rotateDeg: Math.round((pseudo - 0.5) * 540),
      shape: shapes[i % shapes.length],
    });
  }
  return pieces;
}

interface CelebrationBannerState {
  burstKey: number;
  exerciseTitle: string | null;
}

/**
 * Watches live ExerciseValidator state across the session and fires a subtle
 * confetti burst (~1.8s) + refined RTL Arabic celebration toast (~3.5s) ONLY
 * when a graded exercise transitions from incomplete -> completed during the
 * active session. Never fires on initial load/refresh for saved completions.
 */
export const ExerciseCelebrationOverlay: React.FC = () => {
  const { curriculum, validationByModule, isSandboxMode } = useJiraState();

  // Initialize snapshot from initial hydrated validation state so saved completions NEVER fire on load
  const prevPassedRef = useRef<Record<string, boolean> | null>(null);
  const confettiTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const burstCounterRef = useRef(0);

  const [confettiBurstKey, setConfettiBurstKey] = useState<number | null>(null);
  const [toastState, setToastState] = useState<CelebrationBannerState | null>(null);

  const titleByModuleId = useMemo(() => {
    const map: Record<string, string> = {};
    for (const mod of curriculum.modules) {
      map[mod.id] = mod.exercise?.title || mod.title;
    }
    map[curriculum.capstone_project.id] = curriculum.capstone_project.title;
    return map;
  }, [curriculum]);

  useEffect(() => {
    const currentSnapshot = buildPassedModuleSnapshot(validationByModule);

    // First effect run after mount: baseline only (zero celebration on initial load/reload)
    if (prevPassedRef.current === null) {
      prevPassedRef.current = currentSnapshot;
      return;
    }

    // Do not celebrate while in Free Sandbox Mode (isolated demo workspace)
    if (isSandboxMode) {
      prevPassedRef.current = currentSnapshot;
      return;
    }

    const newlyCompleted = detectNewlyCompletedModules(
      prevPassedRef.current,
      validationByModule
    );

    prevPassedRef.current = currentSnapshot;

    if (newlyCompleted.length === 0) return;

    const latestId = newlyCompleted[newlyCompleted.length - 1];
    burstCounterRef.current += 1;
    const nextKey = burstCounterRef.current;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (confettiTimerRef.current !== null) {
      window.clearTimeout(confettiTimerRef.current);
      confettiTimerRef.current = null;
    }
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }

    if (!prefersReducedMotion) {
      setConfettiBurstKey(nextKey);
      confettiTimerRef.current = window.setTimeout(() => {
        setConfettiBurstKey(null);
        confettiTimerRef.current = null;
      }, 1850);
    }

    setToastState({
      burstKey: nextKey,
      exerciseTitle: titleByModuleId[latestId] || null,
    });
    toastTimerRef.current = window.setTimeout(() => {
      setToastState(null);
      toastTimerRef.current = null;
    }, 3600);
  }, [validationByModule, isSandboxMode, titleByModuleId]);

  useEffect(() => {
    return () => {
      if (confettiTimerRef.current !== null) {
        window.clearTimeout(confettiTimerRef.current);
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const confettiPieces = useMemo(
    () => (confettiBurstKey !== null ? createConfettiBurst(confettiBurstKey) : []),
    [confettiBurstKey]
  );

  if (confettiBurstKey === null && toastState === null) {
    return null;
  }

  return (
    <>
      {/* Lightweight non-blocking confetti burst (automatically unmounted after ~1.8s) */}
      {confettiBurstKey !== null && (
        <div
          key={`confetti-${confettiBurstKey}`}
          data-testid="exercise-celebration-confetti"
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
        >
          {confettiPieces.map((piece) => (
            <span
              key={piece.id}
              className="jira-confetti-piece absolute top-0 block"
              style={
                {
                  left: `${piece.leftPct}%`,
                  width:
                    piece.shape === 'pill'
                      ? `${piece.sizePx * 1.45}px`
                      : `${piece.sizePx}px`,
                  height:
                    piece.shape === 'rect'
                      ? `${Math.max(4, Math.round(piece.sizePx * 0.55))}px`
                      : `${piece.sizePx}px`,
                  borderRadius:
                    piece.shape === 'dot'
                      ? '9999px'
                      : piece.shape === 'pill'
                      ? '9999px'
                      : '2px',
                  backgroundColor: piece.color,
                  animationDelay: `${piece.delayMs}ms`,
                  animationDuration: `${piece.durationMs}ms`,
                  '--confetti-drift': `${piece.driftPx}px`,
                  '--confetti-rotate': `${piece.rotateDeg}deg`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Refined RTL Arabic celebration toast (auto-dismisses after ~3.5s) */}
      {toastState && (
        <div
          key={`toast-${toastState.burstKey}`}
          dir="rtl"
          role="status"
          aria-live="polite"
          data-testid="exercise-celebration-toast"
          className="fixed top-[108px] left-1/2 -translate-x-1/2 z-[60] max-w-[92vw] w-auto pointer-events-auto animate-celebration-toast"
        >
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white dark:bg-[#111827] border border-emerald-500/45 dark:border-emerald-400/50 shadow-[0_14px_38px_-10px_rgba(16,185,129,0.28)] dark:shadow-[0_16px_42px_-10px_rgba(0,0,0,0.7)] text-right">
            <span className="w-9 h-9 rounded-full bg-emerald-500/15 dark:bg-emerald-500/20 border border-emerald-500/30 dark:border-emerald-400/35 flex items-center justify-center shrink-0 animate-celebration-check">
              <CheckCircle2
                className="w-5 h-5 text-emerald-600 dark:text-emerald-400"
                strokeWidth={2.2}
              />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[13.5px] font-bold text-slate-900 dark:text-white leading-snug">
                <span>أحسنت! أتممت التمرين بنجاح</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 shrink-0" />
              </div>
              {toastState.exerciseTitle && (
                <p className="text-[12px] text-slate-600 dark:text-slate-300 truncate max-w-[300px] sm:max-w-[380px] mt-0.5">
                  {toastState.exerciseTitle}
                </p>
              )}
            </div>
            <button
              type="button"
              aria-label="إغلاق إشعار النجاح"
              onClick={() => setToastState(null)}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
