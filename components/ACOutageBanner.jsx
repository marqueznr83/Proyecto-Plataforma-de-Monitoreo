"use client";

import { ClockIcon, ShieldWarningIcon } from "@/components/PhosphorIcons";
import { useACOutageTimer } from "@/components/useACOutageTimer";

export default function ACOutageBanner({ data }) {
  const isOffline = data?.isOffline || false;
  const isNoAC = !isOffline && (data?.vac === 0 || data?.gridAC?.vac === 0);
  const { formattedLong, formattedClock } = useACOutageTimer(
    data?.acOutageStartTime,
    isNoAC
  );

  if (!isNoAC) return null;

  return (
    <div className="surface-card rounded-3xl p-4 sm:p-5 border-rose-500/35 bg-rose-500/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 alarm-critical-pulse overflow-hidden">
      <div className="accent-hairline accent-hairline-rose" />

      <div className="flex items-center gap-3.5">
        <div className="h-11 w-11 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-500 dark:text-rose-400 flex items-center justify-center shrink-0">
          <ShieldWarningIcon className="w-6 h-6" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Corte de Luz · Sin Entrada AC
            </span>
            <span className="text-[10px] font-mono-num font-semibold px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-300">
              Modo Respaldo UPS
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            El inversor está alimentando la residencia desde baterías y paneles solares.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0 px-4 py-2 rounded-2xl bg-rose-500/10 border border-rose-500/25">
        <ClockIcon className="w-4 h-4 text-rose-500 dark:text-rose-400 shrink-0" />
        <span className="text-xs text-[var(--text-secondary)]">Sin luz:</span>
        <span className="text-rose-600 dark:text-rose-400 font-mono-num font-bold text-sm tracking-tight">
          {formattedLong}
        </span>
        <span className="text-[11px] font-mono-num text-[var(--text-muted)] px-2 py-0.5 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
          {formattedClock}
        </span>
      </div>
    </div>
  );
}
