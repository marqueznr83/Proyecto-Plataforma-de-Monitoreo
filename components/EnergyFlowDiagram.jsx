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

  const solarWatts = data?.ppv !== undefined && data?.ppv !== null ? Math.round(Number(data.ppv)) : 0;
  const solarKW = isOffline
    ? "N/D"
    : data?.ppvKW !== undefined
    ? Number(data.ppvKW).toFixed(2)
    : Number((solarWatts / 1000).toFixed(2)).toFixed(2);
  const vpv =
    data?.vpv !== undefined && data?.vpv !== null
      ? Number(data.vpv).toFixed(1)
      : "85.5";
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

  const syncBadge = isOffline
    ? { text: "Sincronía: Offline", cls: "text-amber-500 border-amber-500/30 bg-amber-500/10" }
    : isNoAC
    ? { text: "Modo Respaldo UPS", cls: "text-rose-500 border-rose-500/35 bg-rose-500/10" }
    : { text: "Sincronía AC: OK", cls: "text-[var(--text-secondary)] border-[var(--border-hairline)] bg-[var(--bg-subtle)]" };

  return (
    <section className="surface-card rounded-3xl p-5 sm:p-6 overflow-hidden">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-[var(--text-primary)]">
            Topología de Energía en Vivo
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Flujo eléctrico entre Paneles Solares, Inversor Growatt SPF 5000, Red AC y Batería
          </p>
        </div>

        <span
          className={`self-start sm:self-auto px-3 py-1 rounded-full border text-[11px] font-mono-num font-medium ${syncBadge.cls}`}
        >
          {syncBadge.text}
        </span>
      </div>

      {/* Top Row: Solar -> Inverter -> Home Load */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_92px_1.15fr_92px_1fr] items-center gap-3 lg:gap-0">
        {/* Node 1: Solar Panels (Amber) */}
        <div className="surface-subcard rounded-2xl p-4 border-amber-500/20 flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-xl bg-amber-500/12 border border-amber-500/25 flex items-center justify-center text-amber-500 dark:text-amber-400 shrink-0">
            <SolarPanelIcon className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-medium text-[var(--text-muted)] block">
              Paneles Solares
            </span>
            <div className="text-lg font-bold font-mono-num text-[var(--text-primary)] leading-tight mt-0.5">
              {isOffline ? "N/D" : solarWatts > 0 ? `${solarWatts} W` : `${solarKW} kW`}
            </div>
            <span className="text-[11px] font-mono-num text-amber-600 dark:text-amber-400/90 block mt-0.5 truncate">
              {isOffline ? "Sin señal" : `${vpv} V DC · ${eTotal} kWh`}
            </span>
          </div>
        </div>

        {/* Connector 1: Solar -> Inverter */}
        <div className="hidden lg:flex flex-col items-center justify-center px-1">
          <svg viewBox="0 0 92 20" className="w-full h-5" aria-hidden="true">
            <line
              x1="4"
              y1="10"
              x2="82"
              y2="10"
              stroke="#f59e0b"
              strokeWidth="2"
              strokeLinecap="round"
              className={isOffline ? "opacity-30" : "animate-flow-line"}
            />
            <path
              d="M78 5 L86 10 L78 15"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={isOffline ? "opacity-30" : ""}
            />
          </svg>
          <span className="text-[10px] font-mono-num text-amber-500 dark:text-amber-400 mt-0.5">
            {isOffline ? "--" : `${vpv}V DC`}
          </span>
        </div>

        {/* Node 2: Central Growatt Inverter (Emerald Highlighted) */}
        <div className="rounded-2xl p-4 border border-emerald-500/35 bg-emerald-500/[0.06] shadow-[0_0_28px_-10px_rgba(16,185,129,0.35)] flex items-center gap-3.5 relative">
          <div className="h-11 w-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 dark:text-emerald-400 shrink-0">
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
                    ? "bg-rose-500/15 text-rose-500 dark:text-rose-400 border-rose-500/30"
                    : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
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

        {/* Connector 2: Inverter -> Home Load */}
        <div className="hidden lg:flex flex-col items-center justify-center px-1">
          <svg viewBox="0 0 92 20" className="w-full h-5" aria-hidden="true">
            <line
              x1="4"
              y1="10"
              x2="82"
              y2="10"
              stroke="#818cf8"
              strokeWidth="2"
              strokeLinecap="round"
              className={isOffline ? "opacity-30" : "animate-flow-line"}
            />
            <path
              d="M78 5 L86 10 L78 15"
              fill="none"
              stroke="#818cf8"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={isOffline ? "opacity-30" : ""}
            />
          </svg>
          <span className="text-[10px] font-mono-num text-indigo-500 dark:text-indigo-400 mt-0.5">
            {isOffline ? "--" : `${facNum.toFixed(1)}Hz AC`}
          </span>
        </div>

        {/* Node 3: Home Consumption (Indigo) */}
        <div className="surface-subcard rounded-2xl p-4 border-indigo-500/20 flex items-center justify-between gap-3">
          <div className="min-w-0 lg:text-right flex-1">
            <span className="text-[11px] font-medium text-[var(--text-muted)] block">
              Salida &amp; Carga
            </span>
            <div className="text-lg font-bold font-mono-num text-[var(--text-primary)] leading-tight mt-0.5">
              {isOffline ? "N/D" : `${houseKW} kW`}
            </div>
            <span className="text-[11px] font-mono-num text-indigo-600 dark:text-indigo-400/90 block mt-0.5 truncate">
              {isOffline ? "Sin datos" : `${houseWatts} W · ${isNoAC ? "Respaldo" : "Normal"}`}
            </span>
          </div>
          <div className="h-11 w-11 rounded-xl bg-indigo-500/12 border border-indigo-500/25 flex items-center justify-center text-indigo-500 dark:text-indigo-400 shrink-0">
            <HouseIcon className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Vertical Branch Stem from Inverter */}
      <div className="hidden lg:flex flex-col items-center my-1">
        <div className="h-7 w-px bg-gradient-to-b from-emerald-500/50 to-[var(--border-hover)] relative flex items-center justify-center">
          <span className="absolute left-3 whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-mono-num font-semibold bg-emerald-500/12 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400">
            {isOffline
              ? "Sin enlace"
              : isNoAC
              ? `Respaldo activo · ${batterySOC}%`
              : `Respaldo listo · ${batterySOC}%`}
          </span>
        </div>
        <div className="w-1/2 h-px bg-gradient-to-r from-sky-500/35 via-[var(--border-hover)] to-emerald-500/35" />
      </div>

      {/* Bottom Row: Grid AC & Battery Bank (Symmetrical Secondary Nodes) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4 mt-4 lg:mt-2">
        {/* Red AC Node */}
        <div
          className={`surface-subcard rounded-2xl p-4 flex items-center justify-between gap-3 ${
            isNoAC
              ? "border-rose-500/40 bg-rose-500/[0.06]"
              : "border-sky-500/20"
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 ${
                isNoAC
                  ? "bg-rose-500/15 border-rose-500/30 text-rose-500 dark:text-rose-400"
                  : "bg-sky-500/12 border-sky-500/25 text-sky-500 dark:text-sky-400"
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
              className={`text-base sm:text-lg font-bold font-mono-num ${
                isNoAC
                  ? "text-rose-500 dark:text-rose-400"
                  : "text-sky-600 dark:text-sky-400"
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
                  ? "bg-amber-500/15 border-amber-500/30 text-amber-500 dark:text-amber-400"
                  : "bg-emerald-500/12 border-emerald-500/25 text-emerald-500 dark:text-emerald-400"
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
                  : "Nivel óptimo en reposo"}
              </span>
            </div>
          </div>

          <div className="text-right shrink-0 flex items-center gap-2.5">
            <div>
              <div className="flex items-baseline justify-end gap-1.5 font-mono-num">
                <span
                  className={`text-base sm:text-lg font-bold ${
                    isBatCritical
                      ? "text-rose-500 dark:text-rose-400"
                      : isBatLow
                      ? "text-amber-500 dark:text-amber-400"
                      : "text-emerald-600 dark:text-emerald-400"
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
