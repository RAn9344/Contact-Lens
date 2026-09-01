import React from 'react';
import { Eye, Clock, Smile, Compass, Smartphone, Radio } from 'lucide-react';
import { VisionFeatures, ImuData } from '../types';

interface SimplifiedFactorGridProps {
  vision: VisionFeatures | null;
  imu: ImuData | null;
  showDetails?: boolean;
}

export const SimplifiedFactorGrid: React.FC<SimplifiedFactorGridProps> = ({ 
  vision, 
  imu,
  showDetails = false
}) => {
  // 1. Eyes
  const eyeClosed = vision?.isEyeClosed || false;
  const eyeLabel = !vision ? '--' : eyeClosed ? 'Closed (Alert)' : 'Normal (Open)';
  const eyeStatus = !vision ? 'nominal' : eyeClosed ? 'critical' : 'nominal';

  // 2. Fatigue (Perclos)
  const fatigueLevel = !vision 
    ? '--' 
    : vision.perclos > 35 ? 'High Fatigue' : vision.perclos > 15 ? 'Moderate' : 'Low (Safe)';
  const fatigueStatus = !vision ? 'nominal' : vision.perclos > 35 ? 'critical' : vision.perclos > 15 ? 'elevated' : 'nominal';

  // 3. Yawning
  const yawnLabel = !vision 
    ? '--' 
    : vision.isYawning ? 'Active Yawn' : vision.totalYawns > 0 ? `${vision.totalYawns} Yawns Logged` : 'None';
  const yawnStatus = !vision ? 'nominal' : vision.isYawning ? 'critical' : vision.totalYawns > 2 ? 'elevated' : 'nominal';

  // 4. Blink Rate
  const blinkLabel = !vision 
    ? '--' 
    : vision.blinkRate < 10 ? 'Slow (Drowsy)' : vision.blinkRate > 30 ? 'Rapid Flutter' : 'Normal';
  const blinkStatus = !vision ? 'nominal' : vision.blinkRate < 10 || vision.blinkRate > 30 ? 'elevated' : 'nominal';

  // 5. Driver Attention
  const attentionLabel = !vision 
    ? '--' 
    : vision.distractionState === 'ROAD_FACING' ? 'Good (Road-Facing)' : vision.distractionState.replace('_', ' ');
  const attentionStatus = !vision ? 'nominal' : vision.distractionState === 'ROAD_FACING' ? 'nominal' : 'elevated';

  // 6. Head Movement
  const headLabel = !imu 
    ? '--' 
    : imu.isNodding ? 'Nod Jerk' : imu.headTiltAngle > 20 ? 'Tilted' : 'Normal / Stable';
  const headStatus = !imu ? 'nominal' : imu.isNodding ? 'critical' : imu.headTiltAngle > 20 ? 'elevated' : 'nominal';

  const cards = [
    {
      id: 'card-eye-condition',
      icon: <Eye className="w-5 h-5" />,
      title: 'Eyes',
      value: eyeLabel,
      status: eyeStatus,
      detail: vision ? `EAR: ${vision.ear.toFixed(2)}` : '--',
      progress: !vision ? 0 : vision.isEyeClosed ? 100 : Math.min(100, (vision.ear / 0.35) * 100),
      color: eyeClosed ? 'red' : 'emerald',
    },
    {
      id: 'card-fatigue-level',
      icon: <span className="text-base">😴</span>,
      title: 'Fatigue',
      value: fatigueLevel,
      status: fatigueStatus,
      detail: vision ? `PERCLOS: ${vision.perclos.toFixed(0)}%` : '--',
      progress: !vision ? 0 : Math.min(100, vision.perclos * 2),
      color: fatigueStatus === 'critical' ? 'red' : fatigueStatus === 'elevated' ? 'amber' : 'emerald',
    },
    {
      id: 'card-yawn-activity',
      icon: <Smile className="w-5 h-5" />,
      title: 'Yawning',
      value: yawnLabel,
      status: yawnStatus,
      detail: vision ? `MAR: ${vision.mar.toFixed(2)}` : '--',
      progress: !vision ? 0 : Math.min(100, (vision.mar / 0.7) * 100),
      color: vision?.isYawning ? 'orange' : 'purple',
    },
    {
      id: 'card-blink-rate',
      icon: <Clock className="w-5 h-5" />,
      title: 'Blink Rate',
      value: vision ? `${vision.blinkRate} /min` : '--',
      subtitle: blinkLabel,
      status: blinkStatus,
      detail: vision ? `Avg: ${vision.avgBlinkDurationMs}ms` : '--',
      progress: !vision ? 0 : Math.min(100, (vision.blinkRate / 40) * 100),
      color: 'blue',
    },
    {
      id: 'card-attention-gaze',
      icon: <Smartphone className="w-5 h-5" />,
      title: 'Attention',
      value: attentionLabel,
      status: attentionStatus,
      detail: vision && vision.distractionDurationMs > 0 ? `${(vision.distractionDurationMs/1000).toFixed(1)}s` : '0s',
      progress: !vision ? 0 : vision.distractionState === 'ROAD_FACING' ? 100 : 30,
      color: attentionStatus === 'nominal' ? 'cyan' : 'amber',
    },
    {
      id: 'card-head-position',
      icon: <Compass className="w-5 h-5" />,
      title: 'Head Position',
      value: headLabel,
      status: headStatus,
      detail: imu ? `Tilt: ${imu.headTiltAngle}° | Acc: ${imu.accMagnitude}g` : '--',
      progress: !imu ? 0 : Math.min(100, Math.max(10, 100 - imu.headTiltAngle * 2)),
      color: headStatus === 'critical' ? 'red' : headStatus === 'elevated' ? 'amber' : 'indigo',
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'critical':
        return 'bg-red-100 text-red-700 border-red-200 animate-pulse';
      case 'elevated':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      default:
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {cards.map((c) => (
        <div
          key={c.id}
          id={c.id}
          className="bg-white rounded-2xl p-4 flex flex-col justify-between hover:shadow-xs transition-all duration-200 border border-slate-200/80 shadow-2xs"
        >
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
              {c.icon}
            </div>
            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${getStatusBadge(c.status)}`}>
              {c.status === 'nominal' ? 'Normal' : c.status === 'elevated' ? 'Warning' : 'Alert'}
            </span>
          </div>

          <div className="mt-3">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-tight">{c.title}</p>
            <p className="text-sm font-extrabold text-slate-900 mt-0.5 truncate">{c.value}</p>
            {c.subtitle && (
              <p className="text-[11px] font-medium text-slate-500 truncate">{c.subtitle}</p>
            )}
            {showDetails && (
              <p className="text-[10px] font-mono text-slate-400 mt-1 truncate">{c.detail}</p>
            )}
          </div>

          <div className="mt-3 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                c.status === 'critical' ? 'bg-red-500' : c.status === 'elevated' ? 'bg-amber-500' : 'bg-cyan-500'
              }`}
              style={{ width: `${c.progress}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
