"use client";

import {
  SolarPanelIcon,
  LightningIcon,
  BatteryFullIcon,
  BatteryHighIcon,
  BatteryMediumIcon,
  BatteryLowIcon,
  BatteryWarningIcon,
  HouseIcon,
  WaveSineIcon,
  ThermometerIcon,
} from "@/components/PhosphorIcons";

function MiniSparkline({ values = [], color = "#38bdf8", id = "spark" }) {
  const clean = values.filter((v) => typeof v === "number" && !Number.isNaN(v));
  const series = clean.length >= 2 ? clean.slice(-18) : [50, 50.4, 49.8, 50.2, 50.1, 50.3];
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min;
  const w = 92;
  const h = 36;
  const padX = 5;
  const padY = 6;

  const points = series.map((val, idx) => {
    const x = padX + (idx / Math.max(1, series.length - 1)) * (w - padX * 2);
    const y = span === 0
      ? h * 0.52
      : h - padY - ((val - min) / span) * (h - padY * 2);
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  });

  const last = points[points.length - 1];
  const lineD = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");
  const areaD = `${lineD} L ${last[0]} ${h} L ${points[0][0]} ${h} Z`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="w-[92px] h-[36px] shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`grad-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.34" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#grad-${id})`} />
      <path
        d={lineD}
        fill="none"
        stroke={color}
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Glowing terminal live dot matching reference */}
      <circle cx={last[0]} cy={last[1]} r="5" fill={color} opacity="0.24" />
      <circle cx={last[0]} cy={last[1]} r="2.6" fill={color} />
    </svg>
  );
}

export default function KPICards({ data }) {
  const isOffline = data?.isOffline || false;
  const isNoAC = !isOffline && (data?.vac === 0 || data?.gridAC?.vac === 0);

  const vacNum = data?.vac !== undefined && data?.vac !== null ? Number(data.vac) : 230;
  const facNum = data?.fac !== undefined && data?.fac !== null ? Number(data.fac) : 60.0;

  const batSOC =
    data?.batterySOC !== null && data?.batterySOC !== undefined
      ? Math.round(Number(data.batterySOC))
      : data?.battery?.soc !== null && data?.battery?.soc !== undefined
      ? Math.round(Number(data.battery.soc))
      : 100;

  const batVolts =
    data?.batteryVoltage !== null && data?.batteryVoltage !== undefined
      ? Number(data.batteryVoltage).toFixed(1)
      : data?.battery?.voltage !== null && data?.battery?.voltage !== undefined
      ? Number(data.battery.voltage).toFixed(1)
      : "54.3";

  const vpvNum =
    data?.vpv !== undefined && data?.vpv !== null
      ? Number(data.vpv)
      : data?.string1?.vpv !== undefined
      ? Number(data.string1.vpv)
      : 85.5;
  const vpv = vpvNum.toFixed(1);

  const ppv = data?.ppv !== undefined && data?.ppv !== null ? Math.round(Number(data.ppv)) : 0;
  const ppvKW =
    data?.ppvKW !== undefined && data?.ppvKW !== null
      ? Number(data.ppvKW)
      : Number((ppv / 1000).toFixed(2));
  const eToday = data?.eToday !== undefined && data?.eToday !== null ? Number(data.eToday) : 0;
  const eTotal =
    data?.eTotal !== undefined && data?.eTotal !== null ? Number(data.eTotal) : 103.4;

  const houseKW =
    data?.houseKW !== undefined && data?.houseKW !== null ? Number(data.houseKW) : 0.85;
  const houseWatts = Math.round(houseKW * 1000);
  const temp =
    data?.temperature !== undefined && data?.temperature !== null
      ? Number(data.temperature).toFixed(1)
      : "34.7";

  const history = Array.isArray(data?.dailyHistory) ? data.dailyHistory : [];
  const pvSeries = history.map((d) => Number(d.ppv > 0 ? d.ppv : (d.vpv ?? vpvNum)));
  const vacSeries = history.map((d) => Number(d.vac ?? 230));
  const loadSeries = history.map((d) => Number(d.houseKW ?? 0.85));

  const BatIcon =
    batSOC <= 20
      ? BatteryWarningIcon
      : batSOC <= 40
      ? BatteryLowIcon
      : batSOC <= 70
      ? BatteryMediumIcon
      : batSOC <= 90
      ? BatteryHighIcon
      : BatteryFullIcon;

  const solarBarPct =
    ppv > 0
      ? Math.min(100, Math.max(10, (ppv / 5000) * 100))
      : Math.min(100, Math.max(14, (vpvNum / 450) * 100));
  const acBarPct = isNoAC ? 0 : Math.min(100, Math.max(8, ((vacNum - 170) / 90) * 100));
  const batBarPct = Math.min(100, Math.max(0, batSOC));
  const loadBarPct = Math.min(100, Math.max(8, (houseWatts / 5000) * 100));

  const batAccent =
    batSOC <= 30
      ? {
          hairline: "accent-hairline-rose",
          iconWell: "bg-rose-500/12 border-rose-500/25 text-rose-500 dark:text-rose-400",
          socBox: "bg-rose-500/15 border-rose-500/30 text-rose-600 dark:text-rose-400",
          bar: "from-rose-500 to-rose-400",
          label: "Crítico",
          text: "text-rose-600 dark:text-rose-400",
        }
      : batSOC <= 60
      ? {
          hairline: "accent-hairline-amber",
          iconWell: "bg-amber-500/12 border-amber-500/25 text-amber-600 dark:text-amber-400",
          socBox: "bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-400",
          bar: "from-amber-500 to-amber-400",
          label: "Bajo",
          text: "text-amber-700 dark:text-amber-400",
        }
      : {
          hairline: "accent-hairline-emerald",
          iconWell: "bg-emerald-500/12 border-emerald-500/25 text-emerald-600 dark:text-emerald-400",
          socBox: "bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-400",
          bar: "from-emerald-500 to-teal-400",
          label: "Óptimo",
          text: "text-emerald-700 dark:text-emerald-400",
        };

  return (
    <section className="animate-enter">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* 1. SOLAR PV CARD */}
        <article className="surface-card surface-card-hover rounded-3xl p-5 flex flex-col justify-between gap-4 overflow-hidden">
          <div className="accent-hairline accent-hairline-amber" />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-[var(--text-secondary)]">
              Paneles Solares · PV
            </span>
            <div className="h-9 w-9 rounded-xl bg-amber-500/12 border border-amber-500/25 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
              <SolarPanelIcon className="w-[18px] h-[18px]" />
            </div>
          </div>

          <div className="flex items-end justify-between gap-2">
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span className="text-4xl sm:text-[36px] font-bold leading-none tracking-tight font-mono-num text-[var(--text-primary)]">
                {isOffline ? "N/D" : ppvKW > 0 ? ppvKW.toFixed(2) : ppv}
              </span>
              {!isOffline && (
                <span className="text-sm font-medium text-[var(--text-muted)] font-mono-num">
                  {ppvKW > 0 ? "kW" : "W"}
                </span>
              )}
            </div>
            {!isOffline && (
              <MiniSparkline
                values={pvSeries.length >= 2 ? pvSeries : [vpvNum - 0.6, vpvNum + 0.4, vpvNum - 0.2, vpvNum]}
                color="#f59e0b"
                id="pv"
              />
            )}
          </div>

          <div className="space-y-2">
            <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ background: "var(--track-bg)" }}>
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-700"
                style={{ width: `${isOffline ? 0 : solarBarPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono-num text-[var(--text-muted)]">
              <span>PV {isOffline ? "--" : `${vpv} V`}</span>
              <span>Hoy {isOffline ? "--" : `${eToday} kWh`}</span>
            </div>
          </div>

          <div className="pt-2.5 border-t border-[var(--border-hairline)] flex items-center justify-between text-[11px] font-mono-num">
            <span className="text-[var(--text-secondary)]">Acumulado</span>
            <span className="font-semibold text-amber-700 dark:text-amber-400">
              {isOffline ? "N/D" : `${eTotal} kWh`}
            </span>
          </div>
        </article>

        {/* 2. GRID AC INPUT CARD */}
        <article
          className={`surface-card surface-card-hover rounded-3xl p-5 flex flex-col justify-between gap-4 overflow-hidden ${
            isNoAC ? "border-rose-500/40 alarm-critical-pulse" : ""
          }`}
        >
          <div
            className={`accent-hairline ${isNoAC ? "accent-hairline-rose" : "accent-hairline-sky"}`}
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-[var(--text-secondary)]">
              Entrada AC · Red
            </span>
            <div
              className={`h-9 w-9 rounded-xl border flex items-center justify-center shrink-0 ${
                isNoAC
                  ? "bg-rose-500/15 border-rose-500/30 text-rose-500 dark:text-rose-400"
                  : "bg-sky-500/12 border-sky-500/25 text-sky-600 dark:text-sky-400"
              }`}
            >
              <LightningIcon className="w-[18px] h-[18px]" />
            </div>
          </div>

          <div className="flex items-end justify-between gap-2">
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span
                className={`text-4xl sm:text-[36px] font-bold leading-none tracking-tight font-mono-num ${
                  isNoAC ? "text-rose-500 dark:text-rose-400" : "text-[var(--text-primary)]"
                }`}
              >
                {isOffline ? "N/D" : isNoAC ? "0.0" : vacNum.toFixed(1)}
              </span>
              {!isOffline && (
                <span className="text-sm font-medium text-[var(--text-muted)] font-mono-num">
                  V
                </span>
              )}
            </div>
            {!isOffline && (
              <MiniSparkline
                values={vacSeries.length >= 2 ? vacSeries : [vacNum - 0.5, vacNum + 0.4, vacNum - 0.2, vacNum]}
                color={isNoAC ? "#f43f5e" : "#38bdf8"}
                id="ac"
              />
            )}
          </div>

          <div className="space-y-2">
            <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ background: "var(--track-bg)" }}>
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  isNoAC
                    ? "bg-rose-500"
                    : "bg-gradient-to-r from-sky-500 to-cyan-400"
                }`}
                style={{ width: `${isOffline ? 0 : acBarPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono-num text-[var(--text-muted)]">
              <span>Min 195V</span>
              <span>Max 250V</span>
            </div>
          </div>

          <div className="pt-2.5 border-t border-[var(--border-hairline)] flex items-center justify-between text-[11px] font-mono-num">
            <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              <WaveSineIcon className="w-3.5 h-3.5 text-sky-500 dark:text-sky-400" />
              <span>{isOffline ? "--" : isNoAC ? "0.0 Hz" : `${facNum.toFixed(2)} Hz`}</span>
            </span>
            <span
              className={`font-semibold ${
                isNoAC
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-sky-700 dark:text-sky-400"
              }`}
            >
              {isOffline ? "Offline" : isNoAC ? "Corte AC" : "Normal"}
            </span>
          </div>
        </article>

        {/* 3. BATTERY BMS CARD */}
        <article className="surface-card surface-card-hover rounded-3xl p-5 flex flex-col justify-between gap-4 overflow-hidden">
          <div className={`accent-hairline ${batAccent.hairline}`} />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-[var(--text-secondary)]">
              Batería · BMS
            </span>
            <div
              className={`h-9 w-9 rounded-xl border flex items-center justify-center shrink-0 ${batAccent.iconWell}`}
            >
              <BatIcon className="w-[18px] h-[18px]" />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span className="text-4xl sm:text-[36px] font-bold leading-none tracking-tight font-mono-num text-[var(--text-primary)]">
                {isOffline ? "N/D" : batVolts}
              </span>
              {!isOffline && (
                <span className="text-sm font-medium text-[var(--text-muted)] font-mono-num">
                  V
                </span>
              )}
            </div>
            {!isOffline && (
              <div
                className={`px-3.5 py-2 rounded-2xl border font-mono-num font-bold text-xl sm:text-lg leading-none shrink-0 ${batAccent.socBox}`}
              >
                {batSOC}%
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ background: "var(--track-bg)" }}>
              <div
                className={`h-full rounded-full bg-gradient-to-r ${batAccent.bar} transition-all duration-700`}
                style={{ width: `${isOffline ? 0 : batBarPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono-num text-[var(--text-muted)]">
              <span>Crítico ≤30%</span>
              <span>Bajo ≤60%</span>
            </div>
          </div>

          <div className="pt-2.5 border-t border-[var(--border-hairline)] flex items-center justify-between text-[11px] font-mono-num">
            <span className="text-[var(--text-secondary)]">Estado BMS</span>
            <span className={`font-semibold ${batAccent.text}`}>
              {isOffline ? "Sin datos" : batAccent.label}
            </span>
          </div>
        </article>

        {/* 4. HOME LOAD CARD */}
        <article className="surface-card surface-card-hover rounded-3xl p-5 flex flex-col justify-between gap-4 overflow-hidden">
          <div className="accent-hairline accent-hairline-indigo" />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-[var(--text-secondary)]">
              Consumo · Hogar
            </span>
            <div className="h-9 w-9 rounded-xl bg-indigo-500/12 border border-indigo-500/25 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <HouseIcon className="w-[18px] h-[18px]" />
            </div>
          </div>

          <div className="flex items-end justify-between gap-2">
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span className="text-4xl sm:text-[36px] font-bold leading-none tracking-tight font-mono-num text-[var(--text-primary)]">
                {isOffline ? "N/D" : houseKW.toFixed(2)}
              </span>
              {!isOffline && (
                <span className="text-sm font-medium text-[var(--text-muted)] font-mono-num">
                  kW
                </span>
              )}
            </div>
            {!isOffline && (
              <MiniSparkline
                values={loadSeries.length >= 2 ? loadSeries : [houseKW - 0.04, houseKW + 0.05, houseKW - 0.01, houseKW]}
                color="#818cf8"
                id="load"
              />
            )}
          </div>

          <div className="space-y-2">
            <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ background: "var(--track-bg)" }}>
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-400 transition-all duration-700"
                style={{ width: `${isOffline ? 0 : loadBarPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono-num text-[var(--text-muted)]">
              <span>{isNoAC ? "Modo UPS" : "Modo ByPass"}</span>
              <span>Carga {isOffline ? "--" : `${houseWatts} W`}</span>
            </div>
          </div>

          <div className="pt-2.5 border-t border-[var(--border-hairline)] flex items-center justify-between text-[11px] font-mono-num">
            <span className="flex items-center gap-1 text-[var(--text-secondary)]">
              <ThermometerIcon className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>Inv {isOffline ? "--" : `${temp}°C`}</span>
            </span>
            <span className="font-semibold text-indigo-700 dark:text-indigo-400">
              {data?.efficiency || 98.2}% Ef.
            </span>
          </div>
        </article>
      </div>
    </section>
  );
}
