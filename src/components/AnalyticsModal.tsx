import React from 'react';
import { 
  BarChart3, 
  Download, 
  X, 
  TrendingUp, 
  Clock, 
  AlertTriangle, 
  Eye, 
  Smile, 
  Smartphone,
  CheckCircle2
} from 'lucide-react';
import { TelemetryPoint, AlertEvent } from '../types';

interface AnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  telemetryHistory: TelemetryPoint[];
  alerts: AlertEvent[];
}

export const AnalyticsModal: React.FC<AnalyticsModalProps> = ({
  isOpen,
  onClose,
  telemetryHistory,
  alerts,
}) => {
  if (!isOpen) return null;

  // Calculate aggregates
  const scores = telemetryHistory.map((t) => t.riskScore);
  const avgRisk = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const maxRisk = scores.length > 0 ? Math.max(...scores) : 0;
  const highRiskDurationSec = telemetryHistory.filter((t) => t.riskScore > 60).length;

  const totalYawns = alerts.filter((a) => a.factors.isYawning).length;
  const totalDrowsy = alerts.filter((a) => a.factors.ear < 0.21 || a.factors.perclos > 25).length;
  const totalDistractions = alerts.filter((a) => a.factors.distraction !== 'ROAD_FACING').length;

  // Export CSV
  const handleExportCsv = () => {
    const headers = 'Timestamp,RiskScore,EAR,PERCLOS,MAR,SpeedKmh,RiskLevel\n';
    const rows = telemetryHistory
      .map(
        (t) =>
          `${new Date(t.timestamp).toISOString()},${t.riskScore},${t.ear},${t.perclos},${t.mar},${t.speedKmh},${t.level}`
      )
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `driver_fatigue_telemetry_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export JSON
  const handleExportJson = () => {
    const data = {
      meta: {
        project: 'AI Smart Wearable Glasses for Driver Fatigue Detection',
        exportedAt: new Date().toISOString(),
        totalSamples: telemetryHistory.length,
        avgRisk,
        maxRisk,
      },
      telemetry: telemetryHistory,
      alerts,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `driver_safety_dataset_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-cyan-500/20 text-cyan-400 rounded-xl border border-cyan-500/30">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold">RESEARCH ANALYTICS & TELEMETRY LAB</h2>
              <p className="text-xs text-slate-300">
                Aggregated Multi-Factor Driver Fatigue Dataset & Risk Metrics
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-cyan-50 border border-cyan-100">
              <p className="text-xs font-bold text-cyan-900 uppercase">Average Risk</p>
              <p className="text-2xl font-extrabold font-mono text-cyan-700 mt-1">{avgRisk} / 100</p>
              <p className="text-[11px] text-cyan-600 font-medium mt-0.5">Session Mean</p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100">
              <p className="text-xs font-bold text-amber-900 uppercase">Peak Risk</p>
              <p className="text-2xl font-extrabold font-mono text-amber-700 mt-1">{maxRisk} / 100</p>
              <p className="text-[11px] text-amber-600 font-medium mt-0.5">Max Recorded</p>
            </div>

            <div className="p-4 rounded-2xl bg-red-50 border border-red-100">
              <p className="text-xs font-bold text-red-900 uppercase">Total Alerts</p>
              <p className="text-2xl font-extrabold font-mono text-red-700 mt-1">{alerts.length}</p>
              <p className="text-[11px] text-red-600 font-medium mt-0.5">Dispatched Incidents</p>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50 border border-purple-100">
              <p className="text-xs font-bold text-purple-900 uppercase">High Risk Time</p>
              <p className="text-2xl font-extrabold font-mono text-purple-700 mt-1">{highRiskDurationSec}s</p>
              <p className="text-[11px] text-purple-600 font-medium mt-0.5">Score &gt; 60 Threshold</p>
            </div>
          </div>

          {/* Detailed Event Category Breakdown */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
              EVENT BREAKDOWN BY BIOMETRIC FACTOR
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-100 text-blue-700">
                  <Eye className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800">Drowsiness Incidents</p>
                  <p className="text-lg font-bold font-mono text-slate-900">{totalDrowsy}</p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-orange-100 text-orange-700">
                  <Smile className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800">Yawning Episodes</p>
                  <p className="text-lg font-bold font-mono text-slate-900">{totalYawns}</p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-100 text-purple-700">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800">Distraction Off-Road</p>
                  <p className="text-lg font-bold font-mono text-slate-900">{totalDistractions}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Research Data Export Section */}
          <div className="p-4 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="font-bold text-sm">Download ML Training Dataset</h4>
              <p className="text-xs text-slate-400">
                Includes rolling vision EAR, MAR, PERCLOS, head kinematics, and calibrated risk scores.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleExportCsv}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>

              <button
                onClick={handleExportJson}
                className="px-3.5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 bg-slate-100 rounded-xl transition-colors"
          >
            Close Analytics
          </button>
        </div>
      </div>
    </div>
  );
};
