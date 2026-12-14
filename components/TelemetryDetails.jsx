"use client";

import { useState } from "react";
import {
  SolarPanelIcon,
  BatteryFullIcon,
  LightningIcon,
  CpuIcon,
  CaretDownIcon,
} from "@/components/PhosphorIcons";

export default function TelemetryDetails({ data }) {
  const [isOpen, setIsOpen] = useState(true);

  const isNoAC = data?.vac === 0 || data?.gridAC?.vac === 0;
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

  const vpv =
    data?.vpv !== undefined && data?.vpv !== null
      ? Number(data.vpv).toFixed(1)
      : data?.string1?.vpv !== undefined
      ? Number(data.string1.vpv).toFixed(1)
      : "85.5";

  const ppv =
    data?.ppv !== undefined && data?.ppv !== null ? Math.round(Number(data.ppv)) : 0;
  const ipv =
    data?.string1?.ipv !== undefined
      ? data.string1.ipv
      : Number(vpv) > 0 && ppv > 0
      ? Number((ppv / Number(vpv)).toFixed(2))
      : 0;
  const eToday = data?.eToday !== undefined ? Number(data.eToday) : 0;
  const eTotal =
    data?.eTotal !== undefined ? Number(data.eTotal).toFixed(1) : "103.4";
  const vac =
    data?.vac !== undefined && data?.vac !== null
      ? Number(data.vac).toFixed(1)
      : "230.0";
  const fac =
    data?.fac !== undefined && data?.fac !== null
      ? Number(data.fac).toFixed(2)
      : "60.00";
  const temp =
    data?.temperature !== undefined && data?.temperature !== null
      ? Number(data.temperature).toFixed(1)
      : "34.7";
  const co2 =
    data?.co2SavedKg !== undefined
      ? data.co2SavedKg
      : Number((Number(eTotal) * 0.997).toFixed(1));

  const panels = [
    {
      title: "Paneles Solares PV",
      hairline: "accent-hairline-amber",
      iconWrap: "bg-amber-500/12 border-amber-500/25 text-amber-600 dark:text-amber-400",
      accentValue: "text-amber-700 dark:text-amber-400",
      Icon: SolarPanelIcon,
      rows: [
        { label: "Tensión Strings", value: `${vpv} V`, highlight: true },
        { label: "Potencia en Vivo", value: `${ppv} W`, highlight: ppv > 0 },
        { label: "Corriente PV", value: `${ipv} A` },
        { label: "Generación Hoy", value: `${eToday} kWh` },
        { label: "Total Histórico", value: `${eTotal} kWh` },
      ],
    },
    {
      title: "Batería & BMS",
      hairline: "accent-hairline-emerald",
      iconWrap: "bg-emerald-500/12 border-emerald-500/25 text-emerald-600 dark:text-emerald-400",
      accentValue:
        batSOC <= 30
          ? "text-rose-600 dark:text-rose-400"
          : "text-emerald-700 dark:text-emerald-400",
      Icon: BatteryFullIcon,
      rows: [
        { label: "Voltaje BMS", value: `${batVolts} V`, highlight: true },
        { label: "Nivel SOC", value: `${batSOC} %`, highlight: true },
        { label: "Corriente Carga", value: `${data?.battery?.chgCurr || "0.3"} A` },
        { label: "Comunicación", value: "CAN / RS485" },
        { label: "Salud Banco (SOH)", value: "99.4 %" },
      ],
    },
    {
      title: "Red Eléctrica AC",
      hairline: isNoAC ? "accent-hairline-rose" : "accent-hairline-sky",
      iconWrap: isNoAC
        ? "bg-rose-500/15 border-rose-500/30 text-rose-500 dark:text-rose-400"
        : "bg-sky-500/12 border-sky-500/25 text-sky-600 dark:text-sky-400",
      accentValue: isNoAC
        ? "text-rose-600 dark:text-rose-400"
        : "text-sky-700 dark:text-sky-400",
      Icon: LightningIcon,
      rows: [
        { label: "Voltaje Entrada", value: isNoAC ? "0.0 V" : `${vac} V`, highlight: true },
        { label: "Frecuencia Red", value: isNoAC ? "0.00 Hz" : `${fac} Hz` },
        { label: "Modo Operativo", value: isNoAC ? "Respaldo UPS" : "ByPass AC" },
        { label: "Factor Potencia", value: "1.00 PF" },
        { label: "Rango Protección", value: "195 – 250 V" },
      ],
    },
    {
      title: "Diagnóstico Growatt",
      hairline: "accent-hairline-indigo",
      iconWrap: "bg-indigo-500/12 border-indigo-500/25 text-indigo-600 dark:text-indigo-400",
      accentValue: "text-indigo-700 dark:text-indigo-400",
      Icon: CpuIcon,
      rows: [
        { label: "Modelo", value: "SPF 5000 ES", highlight: true },
        { label: "Temp. Inversor", value: `${temp} °C` },
        { label: "Eficiencia", value: `${data?.efficiency || 98.2} %` },
        { label: "CO₂ Ahorrado", value: `${co2} kg` },
        { label: "Serial SN", value: data?.serialNumber || "AOE9CJC02D" },
      ],
    },
  ];

  return (
    <section className="surface-card rounded-3xl overflow-hidden animate-enter animate-enter-delay-3">
      {/* Compact Single-Row Header on Mobile & Desktop */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 rounded-xl bg-sky-500/12 border border-sky-500/25 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
            <CpuIcon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-[var(--text-primary)] tracking-tight truncate">
              Telemetría técnica y diagnóstico
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
              Parámetros solares PV, BMS batería, red AC y hardware
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Quick-summary pills shown cleanly on md+ just like Must-Monitoreo */}
          <span className="hidden md:inline-flex px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[11px] font-mono-num text-[var(--text-secondary)]">
            PV {vpv}V
          </span>
          <span className="hidden md:inline-flex px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[11px] font-mono-num text-[var(--text-secondary)]">
            BMS {batVolts}V
          </span>
          <span className="hidden md:inline-flex px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[11px] font-mono-num text-[var(--text-secondary)]">
            Inv {temp}°C
          </span>
          <span className="h-8 w-8 rounded-full surface-pill flex items-center justify-center text-[var(--text-secondary)] shrink-0">
            <CaretDownIcon
              className={`w-4 h-4 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
            />
          </span>
        </div>
      </button>

      {/* Smooth Animated Collapsible Container */}
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-4 sm:px-6 pb-5 sm:pb-6 pt-4 sm:pt-5 border-t border-sky-500/25">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
              {panels.map((panel) => {
                const Icon = panel.Icon;
                return (
                  <div
                    key={panel.title}
                    className="surface-subcard rounded-2xl p-4 overflow-hidden"
                  >
                    <div className={`accent-hairline ${panel.hairline}`} />
                    <div className="flex items-center gap-2.5 mb-3.5">
                      <div
                        className={`h-7 w-7 rounded-lg border flex items-center justify-center shrink-0 ${panel.iconWrap}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-primary)] truncate">
                        {panel.title}
                      </h3>
                    </div>

                    <dl className="divide-y divide-[var(--border-hairline)] text-xs">
                      {panel.rows.map((row) => (
                        <div
                          key={row.label}
                          className="py-2 flex items-center justify-between gap-2 first:pt-0 last:pb-0"
                        >
                          <dt className="text-[var(--text-muted)] truncate">
                            {row.label}
                          </dt>
                          <dd
                            className={`font-mono-num font-semibold shrink-0 ${
                              row.highlight
                                ? panel.accentValue
                                : "text-[var(--text-primary)]"
                            }`}
                          >
                            {row.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
