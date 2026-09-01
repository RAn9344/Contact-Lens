import React from 'react';
import { ShieldCheck, AlertTriangle, AlertOctagon, Flame, Eye, Activity } from 'lucide-react';
import { RiskLevel, DriverState } from '../types';

interface RiskGaugeCardProps {
  score: number;
  level: RiskLevel;
  driverState: DriverState;
  ear: number;
  perclos: number;
  mar: number;
}

export const RiskGaugeCard: React.FC<RiskGaugeCardProps> = ({
  score,
  level,
  driverState,
  ear,
  perclos,
  mar,
}) => {
  // Gauge geometry calculation
  const radius = 80;
  const strokeWidth = 14;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  // Arc angle: 260 degrees arc for a modern speedometer gauge
  const arcLength = circumference * (260 / 360);
  const strokeDashoffset = arcLength - (score / 100) * arcLength;

  const getLevelDetails = () => {
    switch (level) {
      case 'SAFE':
        return {
          label: 'SAFE',
          gradientStart: '#10b981',
          gradientEnd: '#059669',
          textColor: 'text-emerald-600',
          badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          containerBorder: 'border-emerald-200',
          icon: <ShieldCheck className="w-5 h-5 text-emerald-500" />,
          subtitle: 'Driver Alertness Optimal',
        };
      case 'WARNING':
        return {
          label: 'WARNING',
          gradientStart: '#f59e0b',
          gradientEnd: '#d97706',
          textColor: 'text-amber-600',
          badgeBg: 'bg-amber-50 text-amber-700 border-amber-200',
          containerBorder: 'border-amber-200',
          icon: <AlertTriangle className="w-5 h-5 text-amber-500" />,
          subtitle: 'Fatigue Markers Emerging',
        };
      case 'HIGH_RISK':
        return {
          label: 'HIGH RISK',
          gradientStart: '#ea580c',
          gradientEnd: '#c2410c',
          textColor: 'text-orange-600',
          badgeBg: 'bg-orange-50 text-orange-700 border-orange-200',
          containerBorder: 'border-orange-300 ring-2 ring-orange-200',
          icon: <AlertOctagon className="w-5 h-5 text-orange-500 animate-pulse" />,
          subtitle: 'Buzzer & Haptic Warning Active',
        };
      case 'EMERGENCY':
        return {
          label: 'EMERGENCY',
          gradientStart: '#ef4444',
          gradientEnd: '#b91c1c',
          textColor: 'text-red-600',
          badgeBg: 'bg-red-100 text-red-800 border-red-300 animate-pulse',
          containerBorder: 'border-red-400 ring-4 ring-red-200 animate-emergency',
          icon: <Flame className="w-5 h-5 text-red-600 animate-bounce" />,
          subtitle: 'SOS Protocol Engaged',
        };
    }
  };

  const details = getLevelDetails();

  return (
    <div 
      id="main-risk-gauge-card" 
      className={`glass-panel rounded-2xl p-6 relative overflow-hidden transition-all duration-300 shadow-sm ${details.containerBorder}`}
    >
      {/* Subtle Background Glow */}
      <div 
        className="absolute -top-16 -left-16 w-44 h-44 rounded-full blur-3xl opacity-20 pointer-events-none transition-colors duration-500"
        style={{ background: details.gradientStart }}
      />

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-600" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            DRIVER RISK SCORE
          </h2>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-400">STATE:</span>
          <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold uppercase border ${
            driverState === 'ALERT' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
            driverState === 'DROWSY' ? 'bg-amber-50 text-amber-700 border-amber-200' :
            driverState === 'DISTRACTED' ? 'bg-blue-50 text-blue-700 border-blue-200' :
            driverState === 'HIGH_RISK' ? 'bg-orange-50 text-orange-700 border-orange-200' :
            'bg-red-100 text-red-800 border-red-300 animate-pulse'
          }`}>
            {driverState}
          </span>
        </div>
      </div>

      {/* Circular Animated SVG Gauge */}
      <div className="relative flex flex-col items-center justify-center my-2">
        <svg
          height={radius * 2}
          width={radius * 2}
          className="transform -rotate-[220deg] drop-shadow-xs"
        >
          <defs>
            <linearGradient id="riskScoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={details.gradientStart} />
              <stop offset="100%" stopColor={details.gradientEnd} />
            </linearGradient>
            <linearGradient id="trackGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
          </defs>

          {/* Background Track */}
          <circle
            stroke="url(#trackGradient)"
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />

          {/* Animated Value Arc */}
          <circle
            stroke="url(#riskScoreGradient)"
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={`${arcLength} ${circumference}`}
            style={{
              strokeDashoffset,
              transition: 'stroke-dashoffset 0.4s ease-out, stroke 0.4s ease',
            }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
        </svg>

        {/* Center Content Inside Gauge */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-3">
          <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-none">
            {score}
          </span>
          <span className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">
            / 100
          </span>
        </div>
      </div>

      {/* Level Banner & Subtitle */}
      <div className="mt-3 text-center">
        <div className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold border shadow-xs transition-colors duration-300 ${details.badgeBg}`}>
          {details.icon}
          <span>{details.label}</span>
        </div>
        <p className="text-xs text-slate-500 font-medium mt-1.5">
          {details.subtitle}
        </p>
      </div>

      {/* Bottom Micro Metrics */}
      <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="bg-slate-50/80 rounded-lg p-2 border border-slate-100">
          <p className="text-[10px] uppercase font-bold text-slate-400">EAR Index</p>
          <p className="font-mono font-bold text-slate-800 text-sm mt-0.5">{ear.toFixed(2)}</p>
        </div>
        <div className="bg-slate-50/80 rounded-lg p-2 border border-slate-100">
          <p className="text-[10px] uppercase font-bold text-slate-400">PERCLOS</p>
          <p className="font-mono font-bold text-slate-800 text-sm mt-0.5">{perclos.toFixed(0)}%</p>
        </div>
        <div className="bg-slate-50/80 rounded-lg p-2 border border-slate-100">
          <p className="text-[10px] uppercase font-bold text-slate-400">MAR Index</p>
          <p className="font-mono font-bold text-slate-800 text-sm mt-0.5">{mar.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
};
