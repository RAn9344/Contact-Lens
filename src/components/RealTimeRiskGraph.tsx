import React, { useRef, useEffect } from 'react';
import { TrendingUp, Maximize2, ShieldAlert } from 'lucide-react';
import { TelemetryPoint, RiskLevel } from '../types';

interface RealTimeRiskGraphProps {
  telemetryHistory: TelemetryPoint[];
  currentScore: number;
  riskLevel: RiskLevel;
}

export const RealTimeRiskGraph: React.FC<RealTimeRiskGraphProps> = ({
  telemetryHistory,
  currentScore,
  riskLevel,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high DPI
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const padTop = 18;
    const padBottom = 26;
    const padLeft = 32;
    const padRight = 16;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;

    ctx.clearRect(0, 0, w, h);

    // 1. Draw Threshold Background Zones
    // Emergency: 80 - 100 (top 20%)
    ctx.fillStyle = 'rgba(239, 68, 68, 0.08)';
    ctx.fillRect(padLeft, padTop, plotW, plotH * 0.2);

    // High Risk: 60 - 80
    ctx.fillStyle = 'rgba(249, 115, 22, 0.08)';
    ctx.fillRect(padLeft, padTop + plotH * 0.2, plotW, plotH * 0.2);

    // Warning: 30 - 60
    ctx.fillStyle = 'rgba(245, 158, 11, 0.06)';
    ctx.fillRect(padLeft, padTop + plotH * 0.4, plotW, plotH * 0.3);

    // Safe: 0 - 30
    ctx.fillStyle = 'rgba(16, 185, 129, 0.05)';
    ctx.fillRect(padLeft, padTop + plotH * 0.7, plotW, plotH * 0.3);

    // 2. Draw Horizontal Grid Lines & Y-Axis Labels
    const thresholds = [
      { val: 100, label: '100', color: '#ef4444' },
      { val: 80, label: '80', color: '#ea580c' },
      { val: 60, label: '60', color: '#f59e0b' },
      { val: 30, label: '30', color: '#10b981' },
      { val: 0, label: '0', color: '#94a3b8' },
    ];

    ctx.font = '10px JetBrains Mono';
    ctx.textAlign = 'right';

    thresholds.forEach((th) => {
      const y = padTop + (1 - th.val / 100) * plotH;

      ctx.strokeStyle = th.val === 0 ? '#cbd5e1' : 'rgba(203, 213, 225, 0.6)';
      ctx.lineWidth = 1;
      ctx.setLineDash(th.val === 0 ? [] : [3, 4]);
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(w - padRight, y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = th.color;
      ctx.fillText(th.label, padLeft - 6, y + 3);
    });

    if (telemetryHistory.length < 2) return;

    // 3. Draw Telemetry Area Gradient & Spline Path
    const points = telemetryHistory.map((pt, i) => {
      const x = padLeft + (i / (telemetryHistory.length - 1)) * plotW;
      const y = padTop + (1 - pt.riskScore / 100) * plotH;
      return { x, y, score: pt.riskScore, level: pt.level };
    });

    // Area fill under line
    const areaGrad = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
    if (riskLevel === 'EMERGENCY') {
      areaGrad.addColorStop(0, 'rgba(239, 68, 68, 0.35)');
      areaGrad.addColorStop(1, 'rgba(239, 68, 68, 0.02)');
    } else if (riskLevel === 'HIGH_RISK') {
      areaGrad.addColorStop(0, 'rgba(249, 115, 22, 0.35)');
      areaGrad.addColorStop(1, 'rgba(249, 115, 22, 0.02)');
    } else if (riskLevel === 'WARNING') {
      areaGrad.addColorStop(0, 'rgba(245, 158, 11, 0.3)');
      areaGrad.addColorStop(1, 'rgba(245, 158, 11, 0.02)');
    } else {
      areaGrad.addColorStop(0, 'rgba(6, 182, 212, 0.25)');
      areaGrad.addColorStop(1, 'rgba(6, 182, 212, 0.01)');
    }

    ctx.beginPath();
    ctx.moveTo(points[0].x, padTop + plotH);
    points.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length - 1].x, padTop + plotH);
    ctx.closePath();
    ctx.fillStyle = areaGrad;
    ctx.fill();

    // Main Stroke Line
    const strokeGrad = ctx.createLinearGradient(padLeft, 0, w - padRight, 0);
    strokeGrad.addColorStop(0, '#06b6d4');
    strokeGrad.addColorStop(0.6, '#6366f1');
    strokeGrad.addColorStop(1, riskLevel === 'EMERGENCY' ? '#ef4444' : riskLevel === 'HIGH_RISK' ? '#f97316' : '#3b82f6');

    ctx.strokeStyle = strokeGrad;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    points.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else {
        const prev = points[i - 1];
        const cx = (prev.x + p.x) / 2;
        ctx.bezierCurveTo(cx, prev.y, cx, p.y, p.x, p.y);
      }
    });
    ctx.stroke();

    // Highlight current active head point
    const lastPoint = points[points.length - 1];
    ctx.fillStyle = riskLevel === 'EMERGENCY' ? '#ef4444' : riskLevel === 'HIGH_RISK' ? '#f97316' : '#06b6d4';
    ctx.beginPath();
    ctx.arc(lastPoint.x, lastPoint.y, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // X-Axis Time Label
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'left';
    ctx.fillText('60s ago', padLeft, h - 8);
    ctx.textAlign = 'center';
    ctx.fillText('30s ago', padLeft + plotW / 2, h - 8);
    ctx.textAlign = 'right';
    ctx.fillText('Now', w - padRight, h - 8);
  }, [telemetryHistory, currentScore, riskLevel]);

  return (
    <div id="real-time-risk-graph-card" className="glass-panel rounded-2xl p-5 shadow-xs flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-cyan-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            REAL-TIME RISK SCORE VS TIME (60s ROLLING WINDOW)
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-slate-600">
            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-ping" />
            LIVE TELEMETRY
          </span>
        </div>
      </div>

      {/* Canvas graph area */}
      <div className="w-full h-44 sm:h-52 relative mt-1">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      {/* Graph Legend / Zone Labels */}
      <div className="mt-2 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-500">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-xs bg-emerald-500" /> 0-30 Safe
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-xs bg-amber-500" /> 31-60 Warning
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-xs bg-orange-500" /> 61-80 High Risk
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-xs bg-red-500" /> 81-100 Emergency
          </span>
        </div>
        <span className="text-slate-400">Sampling: 10 Hz | Hysteresis Filter Active</span>
      </div>
    </div>
  );
};
