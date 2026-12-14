"use client";

import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function GenerationChart({ dailyHistory = [] }) {
  const [metricMode, setMetricMode] = useState("solar");

  let rawData =
    Array.isArray(dailyHistory) && dailyHistory.length > 0 ? dailyHistory : [];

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

  const chartData = rawData.map((d) => ({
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

  const metricConfigs = {
    solar: {
      tabLabel: "Solar",
      title: "Generación Solar Fotovoltaica",
      subtitle: "Últimas 24h · Watts (W)",
      seriesLabel: "Potencia Solar (PV)",
      dataKey: "ppv",
      unit: "W",
      strokeColor: "#f59e0b",
      yDomain: [0, "auto"],
      formatter: (val) => [`${val} W`, "Potencia Solar (PV)"],
    },
    voltaje: {
      tabLabel: "Red AC",
      title: "Voltaje de Entrada Red AC",
      subtitle: "Últimas 24h · Voltios (V)",
      seriesLabel: "Entrada AC",
      dataKey: "vac",
      unit: "V",
      strokeColor: "#38bdf8",
      yDomain: [0, 260],
      formatter: (val) => [
        `${val} V`,
        val === 0 ? "Corte de Luz (0V)" : "Entrada AC",
      ],
    },
    bateria: {
      tabLabel: "Batería",
      title: "Nivel de Carga Batería (SOC)",
      subtitle: "Últimas 24h · Porcentaje (%)",
      seriesLabel: "Nivel Batería",
      dataKey: "batterySOC",
      unit: "%",
      strokeColor: "#10b981",
      yDomain: [0, 100],
      formatter: (val) => [`${val}%`, "Batería (SOC)"],
    },
    consumo: {
      tabLabel: "Consumo",
      title: "Demanda de Potencia del Hogar",
      subtitle: "Últimas 24h · Kilowatts (kW)",
      seriesLabel: "Carga Hogar",
      dataKey: "houseKW",
      unit: "kW",
      strokeColor: "#818cf8",
      yDomain: [0, "auto"],
      formatter: (val) => [`${val} kW`, "Consumo Hogar"],
    },
  };

  const currentConfig = metricConfigs[metricMode] || metricConfigs.solar;

  return (
    <section className="surface-card rounded-3xl p-5 sm:p-6 overflow-hidden">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
        <div>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-[var(--text-primary)]">
            {currentConfig.title}
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {currentConfig.subtitle}
          </p>
        </div>

        {/* High-Contrast Segmented Pill Switcher */}
        <div className="inline-flex items-center p-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-hairline)] self-start sm:self-auto overflow-x-auto max-w-full">
          {Object.entries(metricConfigs).map(([key, cfg]) => {
            const active = metricMode === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setMetricMode(key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 ${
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

      {/* Series Pill & Sample Counter Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 my-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)]">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: currentConfig.strokeColor }}
          />
          <span>{currentConfig.seriesLabel}</span>
        </div>

        <span className="text-[11px] font-mono-num text-[var(--text-muted)]">
          {chartData.length} {chartData.length === 1 ? "muestra" : "muestras"} en el rango · Pasa el puntero para valor exacto
        </span>
      </div>

      {/* Clean Area Chart */}
      <div className="h-64 sm:h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
          >
            <defs>
              <linearGradient id="growattAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={currentConfig.strokeColor}
                  stopOpacity={0.32}
                />
                <stop
                  offset="100%"
                  stopColor={currentConfig.strokeColor}
                  stopOpacity={0.01}
                />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 4"
              stroke="var(--border-hairline)"
              vertical={false}
            />
            <XAxis
              dataKey="time"
              stroke="var(--text-muted)"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              dy={8}
              style={{ fontFamily: "var(--font-jetbrains), monospace" }}
            />
            <YAxis
              stroke="var(--text-muted)"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              domain={currentConfig.yDomain}
              tickFormatter={(val) => `${val}${currentConfig.unit}`}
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
              formatter={currentConfig.formatter}
              labelFormatter={(label) => `Hora: ${label}`}
            />
            <Area
              type="monotone"
              dataKey={currentConfig.dataKey}
              stroke={currentConfig.strokeColor}
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#growattAreaGrad)"
              activeDot={{
                r: 4,
                strokeWidth: 2,
                stroke: currentConfig.strokeColor,
                fill: "var(--bg-surface-solid)",
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
