"use client";

import { useState, useEffect, useRef } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import {
  LightningIcon,
  BellIcon,
  RefreshIcon,
  TelegramIcon,
  CheckCircleIcon,
  TrashIcon,
} from "@/components/PhosphorIcons";

export default function Navbar({ data, onRefresh, isRefreshing }) {
  const [countdown, setCountdown] = useState(300);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [dismissedAlerts, setDismissedAlerts] = useState([]);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          onRefresh();
          return 300;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [onRefresh]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const alerts = data?.alerts || [];
  useEffect(() => {
    if (alerts.length === 0 && dismissedAlerts.length > 0) {
      setDismissedAlerts([]);
    }
  }, [alerts.length, dismissedAlerts.length]);

  const handleDismissAlert = (id) => {
    setDismissedAlerts((prev) => [...prev, id]);
  };

  const handleClearAllAlerts = () => {
    setDismissedAlerts(alerts.map((a) => a.id));
  };

  const visibleAlerts = alerts.filter(
    (a) => !dismissedAlerts.includes(a.id) && a.id !== "bat_not_optimal"
  );

  const isOffline = data?.isOffline || false;
  const isNoAC = !isOffline && (data?.vac === 0 || data?.gridAC?.vac === 0);
  const hasCritical = visibleAlerts.some((a) => a.severity === "critical");
  const hasWarning = visibleAlerts.some((a) => a.severity === "warning");

  let statusPillClass =
    "bg-emerald-500/10 border-emerald-500/25 text-emerald-600 dark:text-emerald-400";
  let statusDotClass = "bg-emerald-500";
  let statusLabelShort = "En línea";
  let statusLabelFull = "En línea · Solar";

  if (isOffline) {
    statusPillClass =
      "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400";
    statusDotClass = "bg-amber-500";
    statusLabelShort = "Offline";
    statusLabelFull = "Sin enlace Wi-Fi";
  } else if (isNoAC) {
    statusPillClass =
      "bg-rose-500/12 border-rose-500/35 text-rose-600 dark:text-rose-400";
    statusDotClass = "bg-rose-500";
    statusLabelShort = "Corte AC";
    statusLabelFull = "Corte AC · Respaldo";
  } else if (hasCritical) {
    statusPillClass =
      "bg-rose-500/12 border-rose-500/35 text-rose-600 dark:text-rose-400";
    statusDotClass = "bg-rose-500";
    statusLabelShort = "Crítico";
    statusLabelFull = "Crítico";
  } else if (hasWarning) {
    statusPillClass =
      "bg-amber-500/12 border-amber-500/30 text-amber-600 dark:text-amber-400";
    statusDotClass = "bg-amber-500";
    statusLabelShort = "Aviso";
    statusLabelFull = "Advertencia";
  }

  return (
    <header className="sticky top-0 z-40 w-full glass-nav">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-2.5 sm:py-0 sm:min-h-[65px] flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 md:gap-3">
        {/* Row 1 (Mobile) / Left (Desktop): Brand + Mobile Inline Status Pill */}
        <div className="flex items-center justify-between gap-2.5 min-w-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-emerald-500/12 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <LightningIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-[13.5px] sm:text-[15px] font-extrabold tracking-tight uppercase text-[var(--text-primary)] truncate">
                  {data?.plantName || "Casa Nelson Márquez"}
                </h1>
                <span className="hidden lg:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-secondary)] shrink-0">
                  {data?.inverterModel || "Growatt SPF 5000 ES"} · Solar
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] font-mono-num truncate">
                Residencial · SN {data?.serialNumber || "AOE9CJC02D"}
              </p>
            </div>
          </div>

          {/* Mobile-only compact status pill on Row 1 right */}
          <div
            className={`md:hidden h-8 px-3 rounded-full border text-[11px] font-semibold flex items-center gap-1.5 shrink-0 ${statusPillClass}`}
          >
            <span className="relative flex h-2 w-2">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full ${statusDotClass} opacity-75`}
              />
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${statusDotClass}`}
              />
            </span>
            <span>{statusLabelShort}</span>
          </div>
        </div>

        {/* Row 2 (Mobile Full-Width Action Bar) / Right (Desktop Pill Cluster) */}
        <div className="flex items-center justify-between md:justify-end gap-2">
          {/* Desktop-only full status pill */}
          <div
            className={`hidden md:flex h-9 px-3.5 rounded-full border text-xs font-semibold items-center gap-2 shrink-0 ${statusPillClass}`}
          >
            <span className="relative flex h-2 w-2">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full ${statusDotClass} opacity-75`}
              />
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${statusDotClass}`}
              />
            </span>
            <span>{statusLabelFull}</span>
          </div>

          {/* 5-Minute Auto-Refresh Countdown Pill */}
          <div
            className="h-9 px-3 rounded-full surface-pill flex items-center gap-1.5 text-xs font-mono-num text-[var(--text-secondary)] cursor-default select-none shrink-0"
            title="Actualización automática protegida cada 5 minutos"
          >
            <RefreshIcon
              className={`w-3.5 h-3.5 text-[var(--text-muted)] ${isRefreshing ? "animate-spin text-sky-400" : ""}`}
            />
            <span>{countdown}s</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Bell Notifications Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className={`h-9 w-9 rounded-full surface-pill flex items-center justify-center relative cursor-pointer active:scale-95 ${
                  visibleAlerts.length > 0
                    ? hasCritical
                      ? "text-rose-500 border-rose-500/40"
                      : "text-amber-500 border-amber-500/40"
                    : "text-[var(--text-secondary)]"
                }`}
                title="Alertas del sistema"
                aria-label="Alertas del sistema"
              >
                <BellIcon className="w-[18px] h-[18px]" />
                {visibleAlerts.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold font-mono-num text-white">
                    {visibleAlerts.length}
                  </span>
                )}
              </button>

              {isDropdownOpen && (
                <div
                  className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 mt-2.5 sm:w-96 rounded-2xl border p-4 z-50 text-xs space-y-3 shadow-2xl"
                  style={{
                    background: "var(--bg-surface-solid)",
                    borderColor: "var(--border-hover)",
                  }}
                >
                  <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-hairline)]">
                    <span className="font-bold text-sm text-[var(--text-primary)]">
                      Alertas del Sistema
                    </span>
                    <div className="flex items-center gap-2">
                      {visibleAlerts.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearAllAlerts}
                          className="text-[11px] font-semibold text-rose-500 hover:opacity-80 flex items-center gap-1 bg-rose-500/10 px-2 py-1 rounded-lg border border-rose-500/20 cursor-pointer"
                        >
                          <TrashIcon className="w-3.5 h-3.5" />
                          <span>Limpiar</span>
                        </button>
                      )}
                      <span className="font-mono-num text-[11px] text-[var(--text-muted)] bg-[var(--bg-subtle)] px-2 py-0.5 rounded-full border border-[var(--border-hairline)]">
                        {visibleAlerts.length}
                      </span>
                    </div>
                  </div>

                  <div className="max-h-72 overflow-y-auto space-y-2 pr-0.5">
                    {visibleAlerts.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-6 text-center space-y-2">
                        <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center justify-center">
                          <CheckCircleIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="font-semibold text-emerald-500 block text-xs">
                            Sistema en operación normal
                          </span>
                          <span className="text-[11px] text-[var(--text-muted)]">
                            No hay alarmas activas sin leer.
                          </span>
                        </div>
                      </div>
                    ) : (
                      visibleAlerts.map((alert) => (
                        <div
                          key={alert.id}
                          className={`p-3 rounded-xl border flex flex-col space-y-1 text-left relative ${
                            alert.severity === "critical"
                              ? "bg-rose-500/8 border-rose-500/25"
                              : "bg-amber-500/8 border-amber-500/25"
                          }`}
                        >
                          <div className="flex items-center justify-between pr-6 gap-2">
                            <span
                              className={`font-bold text-[11px] tracking-wide ${
                                alert.severity === "critical"
                                  ? "text-rose-500 dark:text-rose-400"
                                  : "text-amber-600 dark:text-amber-400"
                              }`}
                            >
                              {alert.title}
                            </span>
                            <span className="text-[10px] font-mono-num text-[var(--text-muted)] shrink-0">
                              {(() => {
                                if (!alert.timestamp) return "";
                                try {
                                  if (!alert.timestamp.includes("T")) return alert.timestamp;
                                  return new Date(alert.timestamp).toLocaleTimeString("es-ES", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  });
                                } catch {
                                  return alert.timestamp;
                                }
                              })()}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDismissAlert(alert.id)}
                            className="absolute top-2.5 right-2.5 h-5 w-5 rounded-md flex items-center justify-center text-[var(--text-muted)] hover:text-rose-500 hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
                            title="Descartar alerta"
                          >
                            ✕
                          </button>

                          <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed pr-4">
                            {alert.message}
                          </p>
                          <span className="text-[10px] font-mono-num text-[var(--text-muted)] pt-1">
                            Código: {alert.code}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Telegram Bot Pill (Circular icon on mobile, full pill on sm+) */}
            <a
              href="https://t.me/tlgnelson_bot"
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 w-9 sm:w-auto sm:px-3.5 rounded-full bg-[#26A5E4]/15 hover:bg-[#26A5E4]/25 border border-[#26A5E4]/35 text-[#0284c7] dark:text-[#38bdf8] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-95 shrink-0"
              title="Abrir @tlgnelson_bot en Telegram"
              aria-label="Abrir Bot de Telegram"
            >
              <TelegramIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Bot Telegram</span>
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
