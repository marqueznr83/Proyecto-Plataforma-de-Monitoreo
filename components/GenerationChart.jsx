"use client";

import { useState, useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const TIME_RANGES = [
  { id: "30m", label: "30m", ms: 30 * 60 * 1000, desc: "Últimos 30 min" },
  { id: "1h", label: "1h", ms: 60 * 60 * 1000, desc: "Última hora" },
  { id: "3h", label: "3h", ms: 3 * 60 * 60 * 1000, desc: "Últimas 3 horas" },
  { id: "6h", label: "6h", ms: 6 * 60 * 60 * 1000, desc: "Últimas 6 horas" },
  { id: "12h", label: "12h", ms: 12 * 60 * 60 * 1000, desc: "Últimas 12 horas" },
  { id: "24h", label: "1d", ms: 24 * 60 * 60 * 1000, desc: "Últimas 24h" },
];

export default function GenerationChart({ dailyHistory = [] }) {
  const [metricMode, setMetricMode] = useState("solar");
  const [rangeId, setRangeId] = useState("24h");
  const [showPrimary, setShowPrimary] = useState(true);
  const [showSecondary, setShowSecondary] = useState(false);

  const selectedRange = TIME_RANGES.find((r) => r.id === rangeId) || TIME_RANGES[5];

  const chartData = useMemo(() => {
    let rawData =
      Array.isArray(dailyHistory) && dailyHistory.length > 0 ? dailyHistory : [];

    // Filter by selected time range when timestamps exist
    if (rawData.length > 0 && selectedRange.id !== "24h") {
      const latestTs = rawData[rawData.length - 1]?.timestamp || Date.now();
      const cutoff = latestTs - selectedRange.ms;
      const filtered = rawData.filter((d) => !d.timestamp || d.timestamp >= cutoff);
      if (filtered.length > 0) {
        rawData = filtered;
      }
    }

    if (rawData.length === 0) {
      const nowStr = new Date().toLocaleTimeString("es-ES", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "America/Caracas",
      });
      rawData = [
        {
          time: "00:00",
          vac: 230,
          batterySOC: 100,
          batteryVoltage: 54.3,
          houseKW: 0.85,
          houseW: 850,
          temperature: 34.5,
          ppv: 0,
          vpv: 85.5,
        },
        {
          time: nowStr,
          vac: 232.2,
          batterySOC: 100,
          batteryVoltage: 54.3,
          houseKW: 0.85,
          houseW: 850,
          temperature: 34.7,
          ppv: 0,
          vpv: 85.5,
        },
      ];
    }

    const mapped = rawData.map((d) => ({
      time: d.time || "--:--",
      vac: d.vac !== undefined && d.vac !== null ? Number(d.vac) : 230,
      batterySOC:
        d.batterySOC !== undefined && d.batterySOC !== null
          ? Number(d.batterySOC)
          : 100,
      batteryVoltage:
        d.batteryVoltage !== undefined && d.batteryVoltage !== null
          ? Number(d.batteryVoltage)
          : 54.3,
      houseKW:
        d.houseKW !== undefined && d.houseKW !== null
          ? Number(d.houseKW)
          : d.houseW
          ? Number((d.houseW / 1000).toFixed(2))
          : 0.85,
      temperature: d.temperature || 34.7,
      ppv:
        d.ppv !== undefined && d.ppv !== null
          ? Number(d.ppv)
          : d.ppvKW
          ? Math.round(d.ppvKW * 1000)
          : 0,
      vpv: d.vpv !== undefined && d.vpv !== null ? Number(d.vpv) : 85.5,
    }));

    return mapped;
  }, [dailyHistory, selectedRange]);

  const metricConfigs = {
    solar: {
      tabLabel: "Solar",
      title: "Generación Solar Fotovoltaica",
      unitLabel: showSecondary && !showPrimary ? "Voltios DC (V)" : "Watts (W)",
      primaryLabel: "Potencia PV",
      primaryKey: "ppv",
      primaryUnit: "W",
      primaryColor: "#f59e0b",
      secondaryLabel: "Tensión PV (V)",
      secondaryKey: "vpv",
      secondaryUnit: "V",
      secondaryColor: "#fb923c",
      yDomain: [0, "auto"],
    },
    voltaje: {
      tabLabel: "Red AC",
      title: "Voltaje de Entrada Red AC",
      unitLabel: "Voltios (V)",
      primaryLabel: "Entrada AC",
      primaryKey: "vac",
      primaryUnit: "V",
      primaryColor: "#38bdf8",
      secondaryLabel: null,
      yDomain: [0, 260],
    },
    bateria: {
      tabLabel: "Batería",
      title: "Nivel de Carga Batería (SOC)",
      unitLabel: "Porcentaje (%)",
      primaryLabel: "Batería SOC",
      primaryKey: "batterySOC",
      primaryUnit: "%",
      primaryColor: "#10b981",
      secondaryLabel: "Voltaje BMS (V)",
      secondaryKey: "batteryVoltage",
      secondaryUnit: "V",
      secondaryColor: "#34d399",
      yDomain: [0, 100],
    },
    consumo: {
      tabLabel: "Consumo",
      title: "Demanda de Potencia del Hogar",
      unitLabel: "Kilowatts (kW)",
      primaryLabel: "Carga Hogar",
      primaryKey: "houseKW",
      primaryUnit: "kW",
      primaryColor: "#818cf8",
      secondaryLabel: null,
      yDomain: [0, "auto"],
    },
  };

  const currentConfig = metricConfigs[metricMode] || metricConfigs.solar;

  const handleSelectMetric = (key) => {
    setMetricMode(key);
    setShowPrimary(true);
    setShowSecondary(key === "solar" && chartData.every((d) => d.ppv === 0));
  };

  const activeUnit =
    !showPrimary && showSecondary && currentConfig.secondaryUnit
      ? currentConfig.secondaryUnit
      : currentConfig.primaryUnit;

  return (
    <section className="surface-card rounded-3xl p-4 sm:p-6 overflow-hidden animate-enter animate-enter-delay-2">
      {/* Header Row: Title + Segmented Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4 mb-3.5 sm:mb-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-[var(--text-primary)]">
            {currentConfig.title}
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {selectedRange.desc} · {currentConfig.unitLabel}
          </p>
        </div>

        {/* Full-Width Equal 4-Column Segmented Tab Bar on Mobile, Compact Pill on Desktop */}
        <div className="grid grid-cols-4 sm:inline-flex items-center p-1 rounded-2xl sm:rounded-full bg-[var(--bg-subtle)] border border-[var(--border-hairline)] w-full sm:w-auto">
          {Object.entries(metricConfigs).map(([key, cfg]) => {
            const active = metricMode === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectMetric(key)}
                className={`px-2 sm:px-3.5 py-2 sm:py-1.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold transition-all cursor-pointer text-center ${
                  active
                    ? "segment-active"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {cfg.tabLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Swipeable Time-Range Strip + Sample Count (Matches Must-Monitoreo Mobile) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3.5 mb-3.5 border-b border-[var(--border-hairline)]">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
          {TIME_RANGES.map((r) => {
            const active = rangeId === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setRangeId(r.id)}
                className={`px-3 sm:px-2.5 py-1.5 sm:py-1 rounded-full text-[11px] font-mono-num font-medium border transition-all cursor-pointer shrink-0 ${
                  active
                    ? "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/40"
                    : "bg-[var(--bg-subtle)] text-[var(--text-muted)] border-transparent hover:border-[var(--border-hairline)] hover:text-[var(--text-primary)]"
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>

        <span className="text-[11px] font-mono-num text-[var(--text-muted)]">
          {chartData.length} {chartData.length === 1 ? "muestra" : "muestras"} en el rango
        </span>
      </div>

      {/* Interactive Series Legend Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              if (currentConfig.secondaryLabel || !showPrimary) {
                setShowPrimary((prev) => (!prev ? true : showSecondary ? false : true));
              }
            }}
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium transition-all cursor-pointer ${
              showPrimary
                ? "bg-[var(--bg-subtle)] border-[var(--border-hover)] text-[var(--text-primary)]"
                : "bg-transparent border-[var(--border-hairline)] text-[var(--text-muted)] opacity-55"
            }`}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: currentConfig.primaryColor }}
            />
            <span>{currentConfig.primaryLabel}</span>
          </button>

          {currentConfig.secondaryLabel && (
            <button
              type="button"
              onClick={() => setShowSecondary((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium transition-all cursor-pointer ${
                showSecondary
                  ? "bg-[var(--bg-subtle)] border-[var(--border-hover)] text-[var(--text-primary)]"
                  : "bg-transparent border-[var(--border-hairline)] text-[var(--text-muted)] opacity-65 hover:opacity-100"
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: currentConfig.secondaryColor }}
              />
              <span>{currentConfig.secondaryLabel}</span>
            </button>
          )}
        </div>

        <span className="hidden sm:inline text-[11px] text-[var(--text-muted)]">
          Toca o pasa el puntero para ver hora y valor exacto
        </span>
      </div>

      {/* Responsive Animated Area Chart */}
      <div className="h-60 sm:h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            key={`${metricMode}-${rangeId}`}
            data={chartData}
            margin={{ top: 10, right: 8, left: -16, bottom: 2 }}
          >
            <defs>
              <linearGradient id="growattPrimaryGrad" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={currentConfig.primaryColor}
                  stopOpacity={0.34}
                />
                <stop
                  offset="100%"
                  stopColor={currentConfig.primaryColor}
                  stopOpacity={0.01}
                />
              </linearGradient>
              {currentConfig.secondaryColor && (
                <linearGradient id="growattSecondaryGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={currentConfig.secondaryColor}
                    stopOpacity={0.26}
                  />
                  <stop
                    offset="100%"
                    stopColor={currentConfig.secondaryColor}
                    stopOpacity={0.01}
                  />
                </linearGradient>
              )}
            </defs>

            <CartesianGrid
              strokeDasharray="3 4"
              stroke="var(--border-hairline)"
              vertical={false}
            />
            <XAxis
              dataKey="time"
              stroke="var(--text-muted)"
              fontSize={10.5}
              tickLine={false}
              axisLine={false}
              minTickGap={42}
              interval="preserveStartEnd"
              dy={8}
              style={{ fontFamily: "var(--font-jetbrains), monospace" }}
            />
            <YAxis
              stroke="var(--text-muted)"
              fontSize={10.5}
              tickLine={false}
              axisLine={false}
              domain={showPrimary ? currentConfig.yDomain : [0, "auto"]}
              tickFormatter={(val) => `${val}${activeUnit}`}
              style={{ fontFamily: "var(--font-jetbrains), monospace" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--tooltip-bg)",
                borderColor: "var(--tooltip-border)",
                borderRadius: "0.875rem",
                color: "var(--text-primary)",
                boxShadow: "0 12px 30px -8px rgba(0, 0, 0, 0.45)",
                fontSize: "12px",
                fontFamily: "var(--font-jetbrains), monospace",
              }}
              itemStyle={{ color: "var(--text-primary)", fontWeight: 600 }}
              labelStyle={{ color: "var(--text-muted)", marginBottom: "4px" }}
              formatter={(value, name) => {
                if (name === currentConfig.secondaryKey) {
                  return [`${value} ${currentConfig.secondaryUnit}`, currentConfig.secondaryLabel];
                }
                const label =
                  metricMode === "voltaje" && Number(value) === 0
                    ? "Corte de Luz (0V)"
                    : currentConfig.primaryLabel;
                return [`${value} ${currentConfig.primaryUnit}`, label];
              }}
              labelFormatter={(label) => `Hora: ${label}`}
            />

            {showPrimary && (
              <Area
                type="monotone"
                dataKey={currentConfig.primaryKey}
                name={currentConfig.primaryKey}
                stroke={currentConfig.primaryColor}
                strokeWidth={2.2}
                fillOpacity={1}
                fill="url(#growattPrimaryGrad)"
                isAnimationActive={true}
                animationDuration={650}
                animationEasing="ease-out"
                dot={chartData.length <= 2 ? { r: 4, fill: currentConfig.primaryColor, strokeWidth: 0 } : false}
                activeDot={{
                  r: 4.5,
                  strokeWidth: 2,
                  stroke: currentConfig.primaryColor,
                  fill: "var(--bg-surface-solid)",
                }}
              />
            )}

            {showSecondary && currentConfig.secondaryKey && (
              <Area
                type="monotone"
                dataKey={currentConfig.secondaryKey}
                name={currentConfig.secondaryKey}
                stroke={currentConfig.secondaryColor}
                strokeWidth={2}
                strokeDasharray="4 3"
                fillOpacity={1}
                fill="url(#growattSecondaryGrad)"
                isAnimationActive={true}
                animationDuration={650}
                animationEasing="ease-out"
                dot={chartData.length <= 2 ? { r: 3.5, fill: currentConfig.secondaryColor, strokeWidth: 0 } : false}
                activeDot={{
                  r: 4,
                  strokeWidth: 2,
                  stroke: currentConfig.secondaryColor,
                  fill: "var(--bg-surface-solid)",
                }}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
