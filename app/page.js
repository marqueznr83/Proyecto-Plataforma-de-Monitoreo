"use client";

import { useState, useEffect, useCallback } from "react";
import Navbar from "@/components/Navbar";
import KPICards from "@/components/KPICards";
import ACOutageBanner from "@/components/ACOutageBanner";
import EnergyFlowDiagram from "@/components/EnergyFlowDiagram";
import GenerationChart from "@/components/GenerationChart";
import TelemetryDetails from "@/components/TelemetryDetails";

export default function Home() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [token, setToken] = useState("75433vd880684dfp20nav03t8zb10xp1");
  const [isDemoMode, setIsDemoMode] = useState(false);

  // Custom Alarm & Inverter Configuration State (preserved 100% intact)
  const [alarmConfig, setAlarmConfig] = useState({
    minVac: 195,
    maxVac: 250,
    lowBat: 60,
    critBat: 30,
    noAC: false,
    hasSolar: true,
    testBatSOC: 50,
  });

  // Telegram bot configuration (preserved 100% intact)
  const [telegramConfig, setTelegramConfig] = useState({
    botToken: "8897443534:AAFrSoP7kbLJ3FBpoiblRhp9qgZC7I53N_0",
    chatId: "",
  });

  // Load Telegram config from localStorage on mount
  useEffect(() => {
    const savedTg = localStorage.getItem("growatt_telegram_config");
    if (savedTg) {
      try {
        const parsed = JSON.parse(savedTg);
        setTelegramConfig(parsed);
      } catch (e) {
        console.error("Error al cargar la configuración de Telegram", e);
      }
    }
  }, []);

  const fetchTelemetry = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const query = new URLSearchParams({
        token: token,
        demo: isDemoMode,
        hasSolar: alarmConfig.hasSolar,
        minVac: alarmConfig.minVac,
        maxVac: alarmConfig.maxVac,
        lowBat: alarmConfig.lowBat,
        critBat: alarmConfig.critBat,
      });

      if (telegramConfig.botToken) {
        query.append("tgToken", telegramConfig.botToken);
      }
      if (telegramConfig.chatId) {
        query.append("tgChatId", telegramConfig.chatId);
      }

      const res = await fetch(`/api/growatt?${query.toString()}`);
      const json = await res.json();
      if (json.success && json.data) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Error al obtener la telemetría Growatt:", err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [token, isDemoMode, alarmConfig, telegramConfig]);

  useEffect(() => {
    fetchTelemetry();
  }, [fetchTelemetry]);

  // Helper to format UTC ISO string to local user time
  const formatLocalTime = (isoString) => {
    if (!isoString) return "--:--";
    try {
      if (!isoString.includes("T")) return isoString;
      const d = new Date(isoString);
      return d.toLocaleTimeString("es-ES", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    } catch {
      return isoString;
    }
  };

  // Ambient top glow reflecting live health
  const isOffline = data?.isOffline || false;
  const isNoAC = !isOffline && (data?.vac === 0 || data?.gridAC?.vac === 0);
  const ambientClass =
    isNoAC || data?.hasCriticalAlert
      ? "ambient-crit"
      : isOffline || data?.hasWarningAlert
      ? "ambient-warn"
      : "ambient-ok";

  return (
    <div className={`min-h-screen flex flex-col ${ambientClass}`}>
      {/* Sticky Glass Navbar */}
      <Navbar
        data={data}
        onRefresh={fetchTelemetry}
        isRefreshing={isRefreshing}
      />

      {/* Centered Obsidian Telemetry Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6">
        {loading && !data ? (
          <div className="space-y-5 animate-pulse">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              <div className="h-44 surface-card rounded-3xl" />
              <div className="h-44 surface-card rounded-3xl" />
              <div className="h-44 surface-card rounded-3xl" />
              <div className="h-44 surface-card rounded-3xl" />
            </div>
            <div className="h-64 surface-card rounded-3xl" />
            <div className="h-80 surface-card rounded-3xl" />
          </div>
        ) : (
          <>
            {/* Top 4 Hero KPI Cards */}
            <KPICards data={data} hasSolar={alarmConfig.hasSolar ?? true} />

            {/* High Priority Outage Banner below 4 KPI cards */}
            <ACOutageBanner data={data} />

            {/* Live Energy Flow Topology */}
            <EnergyFlowDiagram
              data={data}
              hasSolar={alarmConfig.hasSolar ?? true}
            />

            {/* Interactive 24h Historical Charts */}
            <GenerationChart
              dailyHistory={data?.dailyHistory || []}
              hourlyData={data?.hourlyData || []}
              hasSolar={alarmConfig.hasSolar ?? true}
            />

            {/* Collapsible Technical Telemetry & Diagnostics */}
            <TelemetryDetails
              data={data}
              hasSolar={alarmConfig.hasSolar ?? true}
            />
          </>
        )}
      </main>

      {/* Minimalist Telemetry Footer */}
      <footer className="max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5 sm:gap-2 text-[11px] font-mono-num text-[var(--text-muted)]">
        <span>
          {(data?.plantName || "CASA NELSON MÁRQUEZ").toUpperCase()} · Última muestra:{" "}
          <strong className="text-[var(--text-secondary)] font-semibold">
            {formatLocalTime(data?.lastUpdated)}
          </strong>
        </span>
        <span>Actualización protegida cada 5 min</span>
      </footer>
    </div>
  );
}
