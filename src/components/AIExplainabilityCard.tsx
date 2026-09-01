import React from 'react';
import { Sparkles, Info, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { ExplainabilityData, RiskLevel } from '../types';

interface AIExplainabilityCardProps {
  explainability: ExplainabilityData;
  riskLevel: RiskLevel;
}

export const AIExplainabilityCard: React.FC<AIExplainabilityCardProps> = ({
  explainability,
  riskLevel,
}) => {
  const isEmergency = riskLevel === 'EMERGENCY';
  const isHighRisk = riskLevel === 'HIGH_RISK';
  const isWarning = riskLevel === 'WARNING';

  const badgeColor = isEmergency
    ? 'bg-red-50 text-red-700 border-red-200'
    : isHighRisk
    ? 'bg-orange-50 text-orange-700 border-orange-200'
    : isWarning
    ? 'bg-amber-50 text-amber-700 border-amber-200'
    : 'bg-emerald-50 text-emerald-700 border-emerald-200';

  return (
    <div id="ai-explainability-card" className="glass-panel rounded-2xl p-5 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-100 text-cyan-700">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              AI EXPLAINABILITY & CLINICAL RESEARCH RATIONALE
            </h3>
            <p className="text-[11px] text-slate-400">
              Multi-Factor Feature Attribution & Decision Transparency
            </p>
          </div>
        </div>

        <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${badgeColor}`}>
          {explainability.riskScore > 30 ? 'ELEVATED RISK' : 'NOMINAL SAFETY'}
        </span>
      </div>

      {/* Main Rationale Statement */}
      <div className="bg-slate-50/80 rounded-xl p-3.5 border border-slate-200/80">
        <p className="text-[11px] font-bold uppercase text-slate-400 tracking-wider mb-1">
          Why is the risk score at {explainability.riskScore}/100?
        </p>
        <p className="text-sm font-medium text-slate-800 leading-relaxed">
          {explainability.summarySentence}
        </p>
      </div>

      {/* Top Attributed Factors */}
      <div className="mt-3">
        <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-2">
          Primary Risk Drivers Breakdown
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {explainability.topContributors.length > 0 ? (
            explainability.topContributors.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-100 shadow-2xs"
              >
                <div className="min-w-0 pr-2">
                  <p className="text-xs font-semibold text-slate-800 truncate">{item.factor}</p>
                  <p className="text-[10px] text-slate-400 font-mono truncate">{item.detail}</p>
                </div>
                <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 flex-shrink-0">
                  +{item.points} pts
                </span>
              </div>
            ))
          ) : (
            <div className="col-span-2 p-3 text-center text-xs text-slate-500 bg-white rounded-lg border border-slate-100">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 inline mr-1" />
              All multi-factor parameters are within normal baseline ranges.
            </div>
          )}
        </div>
      </div>

      {/* Recommended Action / Dispatch Status */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex items-start gap-2 text-xs">
        <Info className="w-4 h-4 text-cyan-600 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-slate-700">Safety Protocol Decision: </span>
          <span className="text-slate-600">{explainability.recommendation}</span>
        </div>
      </div>
    </div>
  );
};
