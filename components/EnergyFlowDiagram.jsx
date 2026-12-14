"use client";

import {
  SolarPanelIcon,
  CpuIcon,
  HouseIcon,
  LightningIcon,
  BatteryChargingIcon,
} from "@/components/PhosphorIcons";

export default function EnergyFlowDiagram({ data }) {
  const isOffline = data?.isOffline || false;
  const isNoAC = !isOffline && (data?.vac === 0 || data?.gridAC?.vac === 0);

  const solarWatts =
    data?.ppv !== undefined && data?.ppv !== null ? Math.round(Number(data.ppv)) : 0;
  const solarKW = isOffline
    ? "N/D"
    : data?.ppvKW !== undefined
    ? Number(data.ppvKW).toFixed(2)
    : Number((solarWatts / 1000).toFixed(2)).toFixed(2);
  const vpvNum =
    data?.vpv !== undefined && data?.vpv !== null ? Number(data.vpv) : 85.5;
  const vpv = vpvNum.toFixed(1);
  const eTotal =
    data?.eTotal !== undefined && data?.eTotal !== null
      ? Number(data.eTotal).toFixed(1)
      : "103.4";

  const vacNum = data?.vac !== undefined && data?.vac !== null ? Number(data.vac) : 230;
  const facNum = data?.fac !== undefined && data?.fac !== null ? Number(data.fac) : 60.0;
  const houseKW = isOffline
    ? "N/D"
    : data?.houseKW !== undefined
    ? Number(data.houseKW).toFixed(2)
    : "0.85";
  const houseWatts = isOffline ? 0 : Math.round(Number(houseKW) * 1000);
  const temp =
    data?.temperature !== undefined && data?.temperature !== null
      ? Number(data.temperature).toFixed(1)
      : "34.7";

  const batterySOC =
    data?.batterySOC !== null && data?.batterySOC !== undefined
      ? Math.round(Number(data.batterySOC))
      : data?.battery?.soc !== null && data?.battery?.soc !== undefined
      ? Math.round(Number(data.battery.soc))
      : 100;

  const batteryVoltage =
    data?.batteryVoltage !== null && data?.batteryVoltage !== undefined
      ? Number(data.batteryVoltage).toFixed(1)
      : data?.battery?.voltage !== null && data?.battery?.voltage !== undefined
      ? Number(data.battery.voltage).toFixed(1)
      : "54.3";

  const batteryPower =
    data?.batteryPower !== undefined
      ? data.batteryPower
      : data?.battery?.power || 0;
  const batteryKW = Number((batteryPower / 1000).toFixed(2));

  const isBatCritical = batterySOC <= 30;
  const isBatLow = !isBatCritical && batterySOC <= 60;
  const isSolarFlowing = !isOffline && (solarWatts > 0 || vpvNum > 15);
  const isGridFlowing = !isOffline && !isNoAC;
  const isLoadFlowing = !isOffline;
  const isBatFlowing = !isOffline && (isNoAC || Math.abs(batteryPower) > 10);

  const syncBadge = isOffline
    ? { text: "Sincronía: Offline", cls: "text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10" }
    : isNoAC
    ? { text: "Modo Respaldo UPS", cls: "text-rose-600 dark:text-rose-400 border-rose-500/35 bg-rose-500/10" }
    : { text: "Sincronía AC: OK", cls: "text-[var(--text-secondary)] border-[var(--border-hairline)] bg-[var(--bg-subtle)]" };

  return (
    <section className="surface-card rounded-3xl p-4 sm:p-6 overflow-hidden animate-enter animate-enter-delay-1">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 mb-5 sm:mb-6">
        <div>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-[var(--text-primary)]">
            Topología de Energía en Vivo
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
            Flujo eléctrico entre Paneles Solares, Red AC, Inversor Growatt SPF 5000, Salida y Batería
          </p>
        </div>

        <span
          className={`self-start sm:self-auto px-3 py-1 rounded-full border text-[11px] font-mono-num font-medium shrink-0 ${syncBadge.cls}`}
        >
          {syncBadge.text}
        </span>
      </div>

      {/* =================================================================== */}
      {/* MOBILE DEDICATED TOPOLOGY (< lg): 2 Inputs -> Hub -> 2 Outputs       */}
      {/* Curved Bezier Y-Merge & Y-Split SVG Connectors with Glowing Orbs     */}
      {/* =================================================================== */}
      <div className="lg:hidden">
        {/* Tier 1: Dual Inputs (Solar PV + Grid AC) */}
        <div className="grid grid-cols-2 gap-3">
          {/* Solar PV Leaf */}
          <div className="surface-subcard rounded-2xl p-3.5 border-amber-500/25 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] font-semibold text-[var(--text-secondary)] truncate">
                Paneles PV
              </span>
              <div className="h-7 w-7 rounded-lg bg-amber-500/12 border border-amber-500/25 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                <SolarPanelIcon className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="text-base font-bold font-mono-num text-[var(--text-primary)] leading-tight">
                {isOffline ? "N/D" : solarWatts > 0 ? `${solarWatts} W` : `${vpv} V`}
              </div>
              <span className="text-[10px] font-mono-num text-amber-700 dark:text-amber-400 block mt-0.5 truncate">
                {isOffline ? "Offline" : solarWatts > 0 ? `${vpv}V DC` : `DC · ${eTotal}kWh`}
              </span>
            </div>
          </div>

          {/* Grid AC Leaf */}
          <div
            className={`surface-subcard rounded-2xl p-3.5 flex flex-col justify-between gap-2 ${
              isNoAC
                ? "border-rose-500/40 bg-rose-500/[0.06]"
                : "border-sky-500/25"
            }`}
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] font-semibold text-[var(--text-secondary)] truncate">
                Red AC In
              </span>
              <div
                className={`h-7 w-7 rounded-lg border flex items-center justify-center shrink-0 ${
                  isNoAC
                    ? "bg-rose-500/15 border-rose-500/30 text-rose-500 dark:text-rose-400"
                    : "bg-sky-500/12 border-sky-500/25 text-sky-600 dark:text-sky-400"
                }`}
              >
                <LightningIcon className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div
                className={`text-base font-bold font-mono-num leading-tight ${
                  isNoAC ? "text-rose-500 dark:text-rose-400" : "text-[var(--text-primary)]"
                }`}
              >
                {isOffline ? "N/D" : `${vacNum.toFixed(1)} V`}
              </div>
              <span
                className={`text-[10px] font-mono-num block mt-0.5 truncate ${
                  isNoAC ? "text-rose-500 dark:text-rose-400 font-semibold" : "text-sky-700 dark:text-sky-400"
                }`}
              >
                {isOffline ? "Offline" : isNoAC ? "Corte AC" : `${facNum.toFixed(1)}Hz · OK`}
              </span>
            </div>
          </div>
        </div>

        {/* Connector 1: Mirrored Bezier Y-Merge into Central Inverter */}
        <div className="w-full h-11 relative -my-0.5" aria-hidden="true">
          <svg
            viewBox="0 0 320 44"
            className="w-full h-full overflow-visible"
            preserveAspectRatio="none"
          >
            <defs>
              <filter id="mobGlowAmber" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="mobGlowSky" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Left Curve: Solar PV -> Inverter */}
            <path
              id="mobPathSolar"
              d="M 78 2 C 78 24, 154 20, 154 42"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2"
              strokeLinecap="round"
              className={isSolarFlowing ? "animate-flow-line" : "opacity-25"}
            />
            {isSolarFlowing && (
              <circle r="3.4" fill="#fbbf24" filter="url(#mobGlowAmber)">
                <animateMotion dur="2.1s" repeatCount="indefinite">
                  <mpath href="#mobPathSolar" />
                </animateMotion>
              </circle>
            )}

            {/* Right Curve: Grid AC -> Inverter */}
            <path
              id="mobPathGrid"
              d="M 242 2 C 242 24, 166 20, 166 42"
              fill="none"
              stroke={isNoAC ? "#f43f5e" : "#38bdf8"}
              strokeWidth="2"
              strokeLinecap="round"
              className={isGridFlowing ? "animate-flow-line" : "opacity-30"}
            />
            {isGridFlowing && (
              <circle r="3.4" fill="#7dd3fc" filter="url(#mobGlowSky)">
                <animateMotion dur="1.8s" repeatCount="indefinite">
                  <mpath href="#mobPathGrid" />
                </animateMotion>
              </circle>
            )}
          </svg>
        </div>

        {/* Tier 2: Full-Width Central Hub (Inversor Growatt SPF 5000 ES) */}
        <div className="rounded-2xl p-4 border border-emerald-500/35 bg-emerald-500/[0.07] animate-hub-glow flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <CpuIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[var(--text-primary)] truncate">
                Inversor Growatt
              </div>
              <div className="text-[11px] font-mono-num text-[var(--text-secondary)] mt-0.5 truncate">
                SPF 5000 ES · {isOffline ? "--" : `${temp}°C`}
              </div>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-mono-num font-semibold border shrink-0 ${
              isNoAC
                ? "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30"
                : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
            }`}
          >
            {isNoAC ? "UPS" : "ByPass"}
          </span>
        </div>

        {/* Connector 2: Mirrored Bezier Y-Split into Home Load & Battery BMS */}
        <div className="w-full h-11 relative -my-0.5" aria-hidden="true">
          <svg
            viewBox="0 0 320 44"
            className="w-full h-full overflow-visible"
            preserveAspectRatio="none"
          >
            <defs>
              <filter id="mobGlowIndigo" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="mobGlowEmerald" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Left Branch: Inverter -> Home Load (Indigo Animated) */}
            <path
              id="mobPathLoad"
              d="M 154 2 C 154 24, 78 20, 78 42"
              fill="none"
              stroke="#818cf8"
              strokeWidth="2"
              strokeLinecap="round"
              className={isLoadFlowing ? "animate-flow-line" : "opacity-25"}
            />
            {isLoadFlowing && (
              <circle r="3.4" fill="#c7d2fe" filter="url(#mobGlowIndigo)">
                <animateMotion dur="1.75s" repeatCount="indefinite">
                  <mpath href="#mobPathLoad" />
                </animateMotion>
              </circle>
            )}

            {/* Right Branch: Inverter <-> Battery BMS (Emerald) */}
            <path
              id="mobPathBat"
              d="M 166 2 C 166 24, 242 20, 242 42"
              fill="none"
              stroke="#10b981"
              strokeWidth="2"
              strokeLinecap="round"
              className={isBatFlowing ? "animate-flow-line" : "opacity-45"}
            />
            {isBatFlowing && (
              <circle r="3.4" fill="#6ee7b7" filter="url(#mobGlowEmerald)">
                <animateMotion
                  dur="2s"
                  repeatCount="indefinite"
                  keyPoints={isNoAC ? "1;0" : "0;1"}
                  keyTimes="0;1"
                >
                  <mpath href="#mobPathBat" />
                </animateMotion>
              </circle>
            )}
          </svg>
        </div>

        {/* Tier 3: Dual Bottom Outputs (Home Load + Battery BMS) */}
        <div className="grid grid-cols-2 gap-3">
          {/* Home Load Leaf */}
          <div className="surface-subcard rounded-2xl p-3.5 border-indigo-500/25 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] font-semibold text-[var(--text-secondary)] truncate">
                Salida Hogar
              </span>
              <div className="h-7 w-7 rounded-lg bg-indigo-500/12 border border-indigo-500/25 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                <HouseIcon className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="text-base font-bold font-mono-num text-[var(--text-primary)] leading-tight">
                {isOffline ? "N/D" : `${houseKW} kW`}
              </div>
              <span className="text-[10px] font-mono-num text-indigo-700 dark:text-indigo-400 block mt-0.5 truncate">
                {isOffline ? "Sin datos" : `${houseWatts} W · ${isNoAC ? "UPS" : "Normal"}`}
              </span>
            </div>
          </div>

          {/* Battery BMS Leaf */}
          <div
            className={`surface-subcard rounded-2xl p-3.5 flex flex-col justify-between gap-2 ${
              isBatCritical
                ? "border-rose-500/40 bg-rose-500/[0.06]"
                : isBatLow
                ? "border-amber-500/35 bg-amber-500/[0.05]"
                : "border-emerald-500/25"
            }`}
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] font-semibold text-[var(--text-secondary)] truncate">
                Batería BMS
              </span>
              <div
                className={`h-7 w-7 rounded-lg border flex items-center justify-center shrink-0 ${
                  isBatCritical
                    ? "bg-rose-500/15 border-rose-500/30 text-rose-500 dark:text-rose-400"
                    : isBatLow
                    ? "bg-amber-500/15 border-amber-500/30 text-amber-600 dark:text-amber-400"
                    : "bg-emerald-500/12 border-emerald-500/25 text-emerald-600 dark:text-emerald-400"
                }`}
              >
                <BatteryChargingIcon className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-1.5 font-mono-num leading-tight">
                <span
                  className={`text-base font-bold ${
                    isBatCritical
                      ? "text-rose-500 dark:text-rose-400"
                      : isBatLow
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-emerald-700 dark:text-emerald-400"
                  }`}
                >
                  {isOffline ? "N/D" : `${batterySOC}%`}
                </span>
                {!isOffline && (
                  <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                    {batteryVoltage}V
                  </span>
                )}
              </div>
              <span className="text-[10px] font-mono-num text-[var(--text-muted)] block mt-0.5 truncate">
                {isOffline
                  ? "Offline"
                  : isNoAC
                  ? "Respaldo activo"
                  : batteryKW > 0
                  ? `+${batteryKW} kW`
                  : "Listo · Óptimo"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* DESKTOP TOPOLOGY (lg+): Horizontal Main Bus + Glowing Orbs + Branch  */}
      {/* =================================================================== */}
      <div className="hidden lg:block">
        <div className="grid grid-cols-[1fr_100px_1.15fr_100px_1fr] items-center">
          {/* Node 1: Solar Panels (Amber) */}
          <div className="surface-subcard rounded-2xl p-4 border-amber-500/25 flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-amber-500/12 border border-amber-500/25 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
              <SolarPanelIcon className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-medium text-[var(--text-muted)] block">
                Paneles Solares
              </span>
              <div className="text-lg font-bold font-mono-num text-[var(--text-primary)] leading-tight mt-0.5">
                {isOffline ? "N/D" : solarWatts > 0 ? `${solarWatts} W` : `${solarKW} kW`}
              </div>
              <span className="text-[11px] font-mono-num text-amber-700 dark:text-amber-400 block mt-0.5 truncate">
                {isOffline ? "Sin señal" : `${vpv} V DC · ${eTotal} kWh`}
              </span>
            </div>
          </div>

          {/* Desktop Connector 1: Solar -> Inverter with Glowing Orb */}
          <div className="flex flex-col items-center justify-center px-1">
            <svg viewBox="0 0 100 22" className="w-full h-5 overflow-visible" aria-hidden="true">
              <path
                id="deskPathSolar"
                d="M 4 11 L 90 11"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2"
                strokeLinecap="round"
                className={isSolarFlowing ? "animate-flow-line" : "opacity-30"}
              />
              <path
                d="M 85 6 L 93 11 L 85 16"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={isSolarFlowing ? "" : "opacity-30"}
              />
              {isSolarFlowing && (
                <circle r="3.2" fill="#fbbf24">
                  <animateMotion dur="1.9s" repeatCount="indefinite">
                    <mpath href="#deskPathSolar" />
                  </animateMotion>
                </circle>
              )}
            </svg>
            <span className="text-[10px] font-mono-num text-amber-700 dark:text-amber-400 mt-0.5">
              {isOffline ? "--" : `${vpv}V DC`}
            </span>
          </div>

          {/* Node 2: Central Growatt Inverter */}
          <div className="rounded-2xl p-4 border border-emerald-500/35 bg-emerald-500/[0.06] animate-hub-glow flex items-center gap-3.5 relative">
            <div className="h-11 w-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <CpuIcon className="w-6 h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold text-[var(--text-primary)] truncate">
                  Inversor Growatt
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono-num font-semibold border ${
                    isNoAC
                      ? "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30"
                      : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                  }`}
                >
                  {isNoAC ? "UPS" : "ByPass"}
                </span>
              </div>
              <p className="text-[11px] font-mono-num text-[var(--text-secondary)] mt-1 truncate">
                SPF 5000 ES · Temp {isOffline ? "--" : `${temp}°C`}
              </p>
            </div>
          </div>

          {/* Desktop Connector 2: Inverter -> Home Load with Glowing Orb */}
          <div className="flex flex-col items-center justify-center px-1">
            <svg viewBox="0 0 100 22" className="w-full h-5 overflow-visible" aria-hidden="true">
              <path
                id="deskPathLoad"
                d="M 4 11 L 90 11"
                fill="none"
                stroke="#818cf8"
                strokeWidth="2"
                strokeLinecap="round"
                className={isLoadFlowing ? "animate-flow-line" : "opacity-30"}
              />
              <path
                d="M 85 6 L 93 11 L 85 16"
                fill="none"
                stroke="#818cf8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={isLoadFlowing ? "" : "opacity-30"}
              />
              {isLoadFlowing && (
                <circle r="3.2" fill="#c7d2fe">
                  <animateMotion dur="1.7s" repeatCount="indefinite">
                    <mpath href="#deskPathLoad" />
                  </animateMotion>
                </circle>
              )}
            </svg>
            <span className="text-[10px] font-mono-num text-indigo-700 dark:text-indigo-400 mt-0.5">
              {isOffline ? "--" : `${facNum.toFixed(1)}Hz AC`}
            </span>
          </div>

          {/* Node 3: Home Load (Indigo) */}
          <div className="surface-subcard rounded-2xl p-4 border-indigo-500/25 flex items-center justify-between gap-3">
            <div className="min-w-0 text-right flex-1">
              <span className="text-[11px] font-medium text-[var(--text-muted)] block">
                Salida &amp; Carga
              </span>
              <div className="text-lg font-bold font-mono-num text-[var(--text-primary)] leading-tight mt-0.5">
                {isOffline ? "N/D" : `${houseKW} kW`}
              </div>
              <span className="text-[11px] font-mono-num text-indigo-700 dark:text-indigo-400 block mt-0.5 truncate">
                {isOffline ? "Sin datos" : `${houseWatts} W · ${isNoAC ? "Respaldo" : "Normal"}`}
              </span>
            </div>
            <div className="h-11 w-11 rounded-xl bg-indigo-500/12 border border-indigo-500/25 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <HouseIcon className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Desktop Curved Y-Branch Connecting Inverter to Grid AC & Battery BMS */}
        <div className="relative h-12 w-full flex items-center justify-center my-0.5">
          <svg
            viewBox="0 0 600 48"
            className="w-full max-w-2xl h-full overflow-visible"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {/* Left Curve: Grid AC -> Inverter */}
            <path
              id="deskBranchGrid"
              d="M 120 46 C 120 18, 294 28, 294 2"
              fill="none"
              stroke={isNoAC ? "#f43f5e" : "#38bdf8"}
              strokeWidth="1.75"
              strokeLinecap="round"
              className={isGridFlowing ? "animate-flow-line" : "opacity-30"}
            />
            {isGridFlowing && (
              <circle r="3" fill="#7dd3fc">
                <animateMotion dur="2.1s" repeatCount="indefinite">
                  <mpath href="#deskBranchGrid" />
                </animateMotion>
              </circle>
            )}

            {/* Right Curve: Inverter <-> Battery BMS */}
            <path
              id="deskBranchBat"
              d="M 306 2 C 306 28, 480 18, 480 46"
              fill="none"
              stroke="#10b981"
              strokeWidth="1.75"
              strokeLinecap="round"
              className={isBatFlowing ? "animate-flow-line" : "opacity-45"}
            />
            {isBatFlowing && (
              <circle r="3" fill="#6ee7b7">
                <animateMotion
                  dur="2.1s"
                  repeatCount="indefinite"
                  keyPoints={isNoAC ? "1;0" : "0;1"}
                  keyTimes="0;1"
                >
                  <mpath href="#deskBranchBat" />
                </animateMotion>
              </circle>
            )}
          </svg>

          <span className="absolute px-2.5 py-0.5 rounded-full text-[10px] font-mono-num font-semibold bg-[var(--bg-surface-solid)] border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 shadow-sm">
            {isOffline
              ? "Sin enlace"
              : isNoAC
              ? `Respaldo activo · ${batterySOC}%`
              : `Respaldo listo · ${batterySOC}%`}
          </span>
        </div>

        {/* Bottom Symmetrical Row: Grid AC & Battery BMS */}
        <div className="grid grid-cols-2 gap-4">
          {/* Red AC Node */}
          <div
            className={`surface-subcard rounded-2xl p-4 flex items-center justify-between gap-3 ${
              isNoAC
                ? "border-rose-500/40 bg-rose-500/[0.06]"
                : "border-sky-500/25"
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 ${
                  isNoAC
                    ? "bg-rose-500/15 border-rose-500/30 text-rose-500 dark:text-rose-400"
                    : "bg-sky-500/12 border-sky-500/25 text-sky-600 dark:text-sky-400"
                }`}
              >
                <LightningIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-[var(--text-primary)] block truncate">
                  Red Eléctrica (AC IN)
                </span>
                <span
                  className={`text-[11px] font-mono-num block mt-0.5 truncate ${
                    isNoAC
                      ? "text-rose-500 dark:text-rose-400 font-semibold"
                      : "text-[var(--text-muted)]"
                  }`}
                >
                  {isOffline
                    ? "Conexión perdida"
                    : isNoAC
                    ? "Sin tensión de red · Alarma"
                    : `Estable · ${facNum.toFixed(2)} Hz`}
                </span>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div
                className={`text-lg font-bold font-mono-num ${
                  isNoAC
                    ? "text-rose-500 dark:text-rose-400"
                    : "text-sky-700 dark:text-sky-400"
                }`}
              >
                {isOffline ? "N/D" : `${vacNum.toFixed(1)} V`}
              </div>
              <span className="text-[10px] font-mono-num text-[var(--text-muted)]">
                {isNoAC ? "Corte AC" : "Grid In"}
              </span>
            </div>
          </div>

          {/* Battery BMS Node */}
          <div
            className={`surface-subcard rounded-2xl p-4 flex items-center justify-between gap-3 ${
              isBatCritical
                ? "border-rose-500/40 bg-rose-500/[0.06]"
                : isBatLow
                ? "border-amber-500/35 bg-amber-500/[0.05]"
                : "border-emerald-500/25"
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 ${
                  isBatCritical
                    ? "bg-rose-500/15 border-rose-500/30 text-rose-500 dark:text-rose-400"
                    : isBatLow
                    ? "bg-amber-500/15 border-amber-500/30 text-amber-600 dark:text-amber-400"
                    : "bg-emerald-500/12 border-emerald-500/25 text-emerald-600 dark:text-emerald-400"
                }`}
              >
                <BatteryChargingIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-[var(--text-primary)] block truncate">
                  Banco Batería · BMS
                </span>
                <span className="text-[11px] font-mono-num text-[var(--text-muted)] block mt-0.5 truncate">
                  {isOffline
                    ? "Sin telemetría"
                    : batteryKW > 0
                    ? `Cargando +${batteryKW} kW`
                    : batteryKW < 0
                    ? `Descargando ${batteryKW} kW`
                    : "Óptimo en reposo"}
                </span>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="flex items-baseline justify-end gap-1.5 font-mono-num">
                <span
                  className={`text-lg font-bold ${
                    isBatCritical
                      ? "text-rose-500 dark:text-rose-400"
                      : isBatLow
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-emerald-700 dark:text-emerald-400"
                  }`}
                >
                  {isOffline ? "N/D" : `${batterySOC}%`}
                </span>
                {!isOffline && (
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {batteryVoltage} V
                  </span>
                )}
              </div>
              {!isOffline && (
                <div
                  className="w-24 h-1.5 rounded-full overflow-hidden mt-1.5 ml-auto"
                  style={{ background: "var(--track-bg)" }}
                >
                  <div
                    className={`h-full rounded-full ${
                      isBatCritical
                        ? "bg-rose-500"
                        : isBatLow
                        ? "bg-amber-500"
                        : "bg-gradient-to-r from-emerald-500 to-teal-400"
                    }`}
                    style={{ width: `${Math.min(100, Math.max(0, batterySOC))}%` }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
