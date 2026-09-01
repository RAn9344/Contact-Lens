import React from 'react';
import { Eye, Clock, Smile, Compass, Smartphone, Radio } from 'lucide-react';
import { VisionFeatures, ImuData } from '../types';

interface AIFactorGridProps {
  vision: VisionFeatures | null;
  imu: ImuData | null;
}

export const AIFactorGrid: React.FC<AIFactorGridProps> = ({ vision, imu }) => {
  // Eye closure status
  const eyeClosed = vision?.isEyeClosed || false;
  const eyeStatusText = !vision
    ? 'Waiting for Camera'
    : eyeClosed 
    ? `CLOSED (${(vision.eyeClosedDurationMs / 1000).toFixed(1)}s)` 
    : 'OPEN (Nominal)';

  // Blink status
  const blinkStatus = !vision
    ? '--'
    : vision.blinkRate < 10 
    ? 'HYPO-BLINK' 
    : vision.blinkRate > 30 
    ? 'RAPID FLUTTER' 
    : 'NORMAL';

  // Yawn status
  const yawnStatusText = !vision
    ? 'Standby'
    : vision.isYawning 
    ? `ACTIVE YAWN (${(vision.yawnDurationMs / 1000).toFixed(1)}s)` 
    : 'NO YAWN';

  // Head pose status
  const headPoseText = !vision
    ? 'Pose Standby'
    : Math.abs(vision.headPitch) > 15
    ? vision.headPitch < 0 ? 'PITCH DOWN' : 'PITCH UP'
    : Math.abs(vision.headYaw) > 20
    ? 'HEAD TURNED'
    : 'ROAD-FACING';

  // Distraction text
  const distractionText = !vision ? '--' : vision.distractionState.replace('_', ' ');

  // IMU text
  const imuText = !imu
    ? 'ESP32 Disconnected'
    : imu.isNodding
    ? 'NOD JERK DETECTED'
    : imu.headTiltAngle > 20
    ? 'EXCESSIVE TILT'
    : 'STABLE KINEMATICS';

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {/* 1. Eye Status Card */}
      <div 
        id="card-eye-status"
        className={`bg-white rounded-xl p-3.5 flex flex-col justify-between border transition-all duration-300 shadow-2xs ${
          eyeClosed ? 'border-red-300 ring-2 ring-red-100 bg-red-50/40' : 'border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className={`p-1.5 rounded-lg ${eyeClosed ? 'bg-red-100 text-red-600' : 'bg-cyan-100 text-cyan-700'}`}>
            <Eye className="w-4 h-4" />
          </div>
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
            !vision
              ? 'bg-slate-100 text-slate-500 border-slate-200'
              : eyeClosed ? 'bg-red-100 text-red-700 border-red-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
          }`}>
            {!vision ? '--' : eyeClosed ? 'CLOSED' : 'OPEN'}
          </span>
        </div>
        <div className="mt-2.5">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">EAR / Eye Status</p>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-xl font-bold font-mono text-slate-900">
              {vision ? vision.ear.toFixed(2) : '--'}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              {vision ? `P:${vision.perclos.toFixed(0)}%` : ''}
            </span>
          </div>
          <p className="text-[10px] text-slate-500 truncate mt-0.5 font-medium">{eyeStatusText}</p>
        </div>
        {/* Progress bar for PERCLOS */}
        <div className="mt-2 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-300 ${
              vision && vision.perclos > 35 ? 'bg-red-500' : vision && vision.perclos > 15 ? 'bg-amber-500' : 'bg-cyan-500'
            }`}
            style={{ width: `${vision ? Math.min(100, vision.perclos) : 0}%` }}
          />
        </div>
      </div>

      {/* 2. Blink Rate Card */}
      <div 
        id="card-blink-rate"
        className={`bg-white rounded-xl p-3.5 flex flex-col justify-between border transition-all duration-300 shadow-2xs ${
          blinkStatus !== 'NORMAL' && blinkStatus !== '--' ? 'border-amber-300 ring-2 ring-amber-100 bg-amber-50/40' : 'border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
            <Clock className="w-4 h-4" />
          </div>
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
            blinkStatus === 'NORMAL' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
            blinkStatus === '--' ? 'bg-slate-100 text-slate-500 border-slate-200' :
            'bg-amber-100 text-amber-800 border-amber-200'
          }`}>
            {blinkStatus}
          </span>
        </div>
        <div className="mt-2.5">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">Blink Rate</p>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-xl font-bold font-mono text-slate-900">
              {vision ? vision.blinkRate : '--'}
            </span>
            <span className="text-[10px] text-slate-400 font-sans">/min</span>
          </div>
          <p className="text-[10px] text-slate-500 truncate mt-0.5 font-medium">
            {vision ? `Avg: ${vision.avgBlinkDurationMs}ms` : 'Awaiting video'}
          </p>
        </div>
        <div className="mt-2 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
          <div 
            className="h-full bg-blue-500 rounded-full transition-all duration-300"
            style={{ width: `${vision ? Math.min(100, (vision.blinkRate / 40) * 100) : 0}%` }}
          />
        </div>
      </div>

      {/* 3. Yawning Card */}
      <div 
        id="card-yawning-status"
        className={`bg-white rounded-xl p-3.5 flex flex-col justify-between border transition-all duration-300 shadow-2xs ${
          vision?.isYawning ? 'border-orange-300 ring-2 ring-orange-100 bg-orange-50/40' : 'border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className={`p-1.5 rounded-lg ${vision?.isYawning ? 'bg-orange-100 text-orange-700' : 'bg-purple-100 text-purple-700'}`}>
            <Smile className="w-4 h-4" />
          </div>
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
            !vision ? 'bg-slate-100 text-slate-500 border-slate-200' :
            vision.isYawning ? 'bg-orange-100 text-orange-800 border-orange-200 animate-pulse' : 'bg-slate-100 text-slate-600 border-slate-200'
          }`}>
            {vision ? `${vision.totalYawns} YAWNS` : '--'}
          </span>
        </div>
        <div className="mt-2.5">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">MAR / Yawning</p>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-xl font-bold font-mono text-slate-900">
              {vision ? vision.mar.toFixed(2) : '--'}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">MAR</span>
          </div>
          <p className="text-[10px] text-slate-500 truncate mt-0.5 font-medium">{yawnStatusText}</p>
        </div>
        <div className="mt-2 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-300 ${
              vision && vision.mar > 0.55 ? 'bg-orange-500' : 'bg-purple-500'
            }`}
            style={{ width: `${vision ? Math.min(100, (vision.mar / 0.8) * 100) : 0}%` }}
          />
        </div>
      </div>

      {/* 4. Head Pose Card */}
      <div 
        id="card-head-pose"
        className={`bg-white rounded-xl p-3.5 flex flex-col justify-between border transition-all duration-300 shadow-2xs ${
          vision && Math.abs(vision.headPitch) > 18 ? 'border-amber-300 ring-2 ring-amber-100 bg-amber-50/40' : 'border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
            <Compass className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
            {vision ? `P:${vision.headPitch > 0 ? `+${vision.headPitch}` : vision.headPitch}°` : '--'}
          </span>
        </div>
        <div className="mt-2.5">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">Head Pose (3D)</p>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-sm font-bold font-mono text-slate-800">
              {vision ? `Y:${vision.headYaw}°` : '--'}
            </span>
            <span className="text-sm font-bold font-mono text-slate-800">
              {vision ? `R:${vision.headRoll}°` : ''}
            </span>
          </div>
          <p className="text-[10px] text-slate-500 truncate mt-0.5 font-medium">{headPoseText}</p>
        </div>
        <div className="mt-2 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
          <div 
            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
            style={{ width: `${vision ? Math.min(100, Math.max(10, 100 - Math.abs(vision.headPitch) * 2 - Math.abs(vision.headYaw))) : 0}%` }}
          />
        </div>
      </div>

      {/* 5. Distraction Card */}
      <div 
        id="card-distraction-status"
        className={`bg-white rounded-xl p-3.5 flex flex-col justify-between border transition-all duration-300 shadow-2xs ${
          vision && vision.distractionState !== 'ROAD_FACING' ? 'border-amber-300 ring-2 ring-amber-100 bg-amber-50/40' : 'border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className={`p-1.5 rounded-lg ${vision && vision.distractionState !== 'ROAD_FACING' ? 'bg-amber-100 text-amber-700' : 'bg-cyan-100 text-cyan-700'}`}>
            <Smartphone className="w-4 h-4" />
          </div>
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
            !vision ? 'bg-slate-100 text-slate-500 border-slate-200' :
            vision.distractionState === 'ROAD_FACING' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-100 text-amber-800 border-amber-200'
          }`}>
            {!vision ? '--' : vision.distractionState === 'ROAD_FACING' ? 'FOCUSED' : 'OFF-ROAD'}
          </span>
        </div>
        <div className="mt-2.5">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">Gaze & Attention</p>
          <div className="flex items-baseline gap-1 mt-0.5 truncate">
            <span className="text-xs font-bold font-mono text-slate-900 uppercase truncate">{distractionText}</span>
          </div>
          <p className="text-[10px] text-slate-500 truncate mt-0.5 font-medium">
            {vision ? (vision.distractionDurationMs > 0 ? `${(vision.distractionDurationMs / 1000).toFixed(1)}s elapsed` : 'Road-Facing') : 'Awaiting video'}
          </p>
        </div>
        <div className="mt-2 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-300 ${
              vision && vision.distractionState !== 'ROAD_FACING' ? 'bg-amber-500' : 'bg-cyan-500'
            }`}
            style={{ width: `${vision ? (vision.distractionState === 'ROAD_FACING' ? 100 : Math.min(100, (vision.distractionDurationMs / 2000) * 100)) : 0}%` }}
          />
        </div>
      </div>

      {/* 6. IMU Card */}
      <div 
        id="card-imu-kinematics"
        className={`bg-white rounded-xl p-3.5 flex flex-col justify-between border transition-all duration-300 shadow-2xs ${
          imu?.isNodding ? 'border-red-300 ring-2 ring-red-100 bg-red-50/40' : 'border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className={`p-1.5 rounded-lg ${imu?.isNodding ? 'bg-red-100 text-red-600' : 'bg-indigo-100 text-indigo-700'}`}>
            <Radio className="w-4 h-4" />
          </div>
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
            !imu ? 'bg-slate-100 text-slate-500 border-slate-200' :
            imu.isNodding ? 'bg-red-100 text-red-700 border-red-200 animate-pulse' : 'bg-indigo-50 text-indigo-700 border-indigo-200'
          }`}>
            {!imu ? 'BLE DISCONNECTED' : imu.isNodding ? 'NOD JERK' : 'MPU6050'}
          </span>
        </div>
        <div className="mt-2.5">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">IMU Kinematics</p>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-xl font-bold font-mono text-slate-900">
              {imu ? `${imu.headTiltAngle}°` : '--'}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              {imu ? `|A|:${imu.accMagnitude}g` : ''}
            </span>
          </div>
          <p className="text-[10px] text-slate-500 truncate mt-0.5 font-medium">{imuText}</p>
        </div>
        <div className="mt-2 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-300 ${
              imu && imu.isNodding ? 'bg-red-500' : imu && imu.headTiltAngle > 20 ? 'bg-amber-500' : 'bg-indigo-500'
            }`}
            style={{ width: `${imu ? Math.min(100, (imu.headTiltAngle / 40) * 100) : 0}%` }}
          />
        </div>
      </div>
    </div>
  );
};
