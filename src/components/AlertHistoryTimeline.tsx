import React from 'react';
import { History, ShieldAlert, AlertTriangle, AlertOctagon, Trash2, CheckCircle2 } from 'lucide-react';
import { AlertEvent } from '../types';

interface AlertHistoryTimelineProps {
  alerts: AlertEvent[];
  onClearAlerts: () => void;
}

export const AlertHistoryTimeline: React.FC<AlertHistoryTimelineProps> = ({
  alerts,
  onClearAlerts,
}) => {
  return (
    <div id="alert-history-timeline-card" className="glass-panel rounded-2xl p-5 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-slate-700" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            DRIVER SAFETY ALERT EVENT TIMELINE
          </h3>
        </div>

        {alerts.length > 0 && (
          <button
            onClick={onClearAlerts}
            id="clear-alert-history-btn"
            className="text-[11px] font-semibold text-slate-400 hover:text-slate-600 flex items-center gap-1 transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear Log</span>
          </button>
        )}
      </div>

      <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
        {alerts.length > 0 ? (
          alerts.map((alert) => {
            const timeStr = alert.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            const isEmergency = alert.level === 'EMERGENCY';
            const isHigh = alert.level === 'HIGH_RISK';

            return (
              <div
                key={alert.id}
                className={`p-3 rounded-xl border flex items-start justify-between gap-3 transition-all ${
                  isEmergency
                    ? 'bg-red-50/70 border-red-200 text-red-900'
                    : isHigh
                    ? 'bg-orange-50/70 border-orange-200 text-orange-900'
                    : 'bg-amber-50/70 border-amber-200 text-amber-900'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className={`p-1.5 rounded-lg mt-0.5 ${
                    isEmergency ? 'bg-red-500 text-white' : isHigh ? 'bg-orange-500 text-white' : 'bg-amber-500 text-white'
                  }`}>
                    {isEmergency ? (
                      <AlertOctagon className="w-3.5 h-3.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold font-mono text-slate-900">
                        {timeStr}
                      </span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase border ${
                        isEmergency ? 'bg-red-100 text-red-700 border-red-300' :
                        isHigh ? 'bg-orange-100 text-orange-700 border-orange-300' :
                        'bg-amber-100 text-amber-700 border-amber-300'
                      }`}>
                        {alert.level.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-700 mt-0.5">
                      {alert.triggerReason}
                    </p>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <span className="text-xs font-mono font-bold text-slate-900 bg-white/80 px-2 py-0.5 rounded border border-slate-200">
                    Score: {alert.riskScore}
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto mb-1.5 opacity-80" />
            No adverse fatigue or distraction events logged during this drive session.
          </div>
        )}
      </div>
    </div>
  );
};
