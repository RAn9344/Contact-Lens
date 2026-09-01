import React, { useState } from 'react';
import { 
  Bell, 
  ShieldAlert, 
  AlertTriangle, 
  Flame, 
  Trash2, 
  CheckCircle2, 
  Vibrate, 
  Volume2, 
  VolumeX, 
  Filter,
  Sparkles,
  Info,
  Clock
} from 'lucide-react';
import { AlertEvent, RiskLevel, DeviceStatus } from '../types';

interface AlertsViewProps {
  alerts: AlertEvent[];
  onClearAlerts: () => void;
  deviceStatus: DeviceStatus;
  onTestVibration: () => void;
  onTestBuzzer: () => void;
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  alerts,
  onClearAlerts,
  deviceStatus,
  onTestVibration,
  onTestBuzzer,
}) => {
  const [filter, setFilter] = useState<'ALL' | RiskLevel>('ALL');

  const filteredAlerts = filter === 'ALL' ? alerts : alerts.filter((a) => a.level === filter);

  const getBadge = (level: RiskLevel) => {
    switch (level) {
      case 'SAFE':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'WARNING':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'HIGH_RISK':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'EMERGENCY':
        return 'bg-red-100 text-red-800 border-red-300 animate-pulse';
    }
  };

  const getIcon = (level: RiskLevel) => {
    switch (level) {
      case 'WARNING':
        return <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />;
      case 'HIGH_RISK':
        return <ShieldAlert className="w-5 h-5 text-orange-500 flex-shrink-0" />;
      case 'EMERGENCY':
        return <Flame className="w-5 h-5 text-red-600 flex-shrink-0 animate-bounce" />;
      default:
        return <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Bar */}
      <div className="glass-panel rounded-3xl p-6 border border-slate-200/80 bg-white/90">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Bell className="w-4 h-4 text-cyan-600" />
              <span>SAFETY ALERTS & INCIDENT LOGS</span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
              Driver Safety Alert Timeline
            </h2>
            <p className="text-sm text-slate-600 font-medium mt-0.5">
              Chronological log of fatigue warnings, distraction triggers, and haptic interventions.
            </p>
          </div>

          {/* Action & Clear */}
          <div className="flex items-center gap-2">
            {alerts.length > 0 && (
              <button
                onClick={onClearAlerts}
                id="clear-all-alerts-btn"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-red-600 bg-slate-100 hover:bg-red-50 border border-slate-200 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear Logs</span>
              </button>
            )}
          </div>
        </div>

        {/* Hardware Actuator Diagnostic Testing Bar */}
        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/60">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-xl shadow-2xs border border-slate-200">
              <Vibrate className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800">Smart Glasses Actuator Test</h4>
              <p className="text-[11px] text-slate-500 font-medium">
                Verify vibration motor and audio tone responses on the ESP32 hardware.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onTestVibration}
              id="alerts-test-vibration-btn"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-2xs transition-all"
            >
              <Vibrate className="w-3.5 h-3.5 text-orange-500" />
              <span>Test Vibration</span>
            </button>

            <button
              onClick={onTestBuzzer}
              id="alerts-test-buzzer-btn"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-2xs transition-all"
            >
              <Volume2 className="w-3.5 h-3.5 text-red-500" />
              <span>Test Tone</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(['ALL', 'WARNING', 'HIGH_RISK', 'EMERGENCY'] as const).map((lvl) => (
          <button
            key={lvl}
            onClick={() => setFilter(lvl)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
              filter === lvl
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {lvl === 'ALL' ? `All Alerts (${alerts.length})` : `${lvl.replace('_', ' ')} (${alerts.filter((a) => a.level === lvl).length})`}
          </button>
        ))}
      </div>

      {/* Alerts Timeline List */}
      <div className="space-y-3">
        {filteredAlerts.length > 0 ? (
          filteredAlerts.map((alert) => (
            <div
              key={alert.id}
              className="glass-panel rounded-2xl p-4 sm:p-5 border border-slate-200/80 bg-white/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs hover:shadow-xs transition-all"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="p-2.5 rounded-2xl bg-slate-100 border border-slate-200 flex-shrink-0">
                  {getIcon(alert.level)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${getBadge(alert.level)}`}>
                      {alert.level.replace('_', ' ')}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-500">
                      Score: {alert.riskScore}/100
                    </span>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-slate-800 mt-1 leading-snug">
                    {alert.triggerReason}
                  </p>

                  <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-500 font-mono flex-wrap">
                    <span>EAR: {alert.factors.ear.toFixed(2)}</span>
                    <span>PERCLOS: {alert.factors.perclos.toFixed(0)}%</span>
                    <span>MAR: {alert.factors.mar.toFixed(2)}</span>
                    <span>Gaze: {alert.factors.distraction.replace('_', ' ')}</span>
                  </div>
                </div>
              </div>

              <div className="flex-shrink-0 sm:text-right">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  ✓ Glasses Haptic Fired
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="glass-panel rounded-3xl p-12 text-center border border-slate-200 bg-white/80">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h3 className="text-base font-extrabold text-slate-900 mt-3">
              No Safety Incidents Recorded
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              The driver has operated within nominal alertness safety thresholds throughout the current monitoring session.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
