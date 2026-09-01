import React from 'react';
import { Layers, HelpCircle } from 'lucide-react';
import { FactorContribution } from '../types';

interface FactorContributionChartProps {
  contributions: FactorContribution[];
  totalScore: number;
}

export const FactorContributionChart: React.FC<FactorContributionChartProps> = ({
  contributions,
  totalScore,
}) => {
  return (
    <div id="ai-factor-contribution-chart" className="glass-panel rounded-2xl p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-purple-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            MULTI-FACTOR RISK ATTRIBUTION & WEIGHTS
          </h3>
        </div>
        <span className="text-[11px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
          Total: {totalScore} PTS
        </span>
      </div>

      <div className="space-y-3">
        {contributions.map((factor) => {
          const barColor =
            factor.status === 'critical'
              ? 'bg-red-500'
              : factor.status === 'elevated'
              ? 'bg-amber-500'
              : 'bg-gradient-to-r from-cyan-500 to-blue-500';

          return (
            <div key={factor.name} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-semibold text-slate-800 truncate">{factor.name}</span>
                  <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">
                    (W: {factor.weight}%)
                  </span>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs flex-shrink-0">
                  <span className="text-slate-400 text-[11px]">
                    Raw: <strong className="text-slate-700">{factor.rawRisk}</strong>
                  </span>
                  <span className={`font-bold px-1.5 py-0.2 rounded text-[11px] ${
                    factor.weightedPoints > 10 ? 'bg-red-50 text-red-700 font-bold border border-red-200' :
                    factor.weightedPoints > 4 ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                    'bg-slate-50 text-slate-600 border border-slate-200'
                  }`}>
                    +{factor.weightedPoints.toFixed(1)} pts
                  </span>
                </div>
              </div>

              {/* Progress bar representing Raw Risk out of 100 with weight-proportional marker */}
              <div className="relative w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${Math.min(100, Math.max(2, factor.rawRisk))}%` }}
                />
              </div>

              <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                <span className="truncate">{factor.description}</span>
                <span className="uppercase text-[9px] font-bold text-slate-500">
                  Contrib: {((factor.weightedPoints / (totalScore || 1)) * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
