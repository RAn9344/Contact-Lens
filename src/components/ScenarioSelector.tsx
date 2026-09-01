import React from 'react';
import { PlayCircle, SlidersHorizontal, CheckCircle, AlertCircle } from 'lucide-react';
import { ScenarioPreset, DistractionState } from '../types';

interface ScenarioSelectorProps {
  currentScenario: ScenarioPreset;
  onSelectScenario: (scenario: ScenarioPreset) => void;
  manualOverride: boolean;
  onToggleManualOverride: () => void;
  manualEar: number;
  onEarChange: (val: number) => void;
  manualMar: number;
  onMarChange: (val: number) => void;
  manualPitch: number;
  onPitchChange: (val: number) => void;
  manualYaw: number;
  onYawChange: (val: number) => void;
  manualNod: boolean;
  onToggleNod: () => void;
  manualDistraction: DistractionState;
  onDistractionChange: (val: DistractionState) => void;
}

export const ScenarioSelector: React.FC<ScenarioSelectorProps> = ({
  currentScenario,
  onSelectScenario,
  manualOverride,
  onToggleManualOverride,
  manualEar,
  onEarChange,
  manualMar,
  onMarChange,
  manualPitch,
  onPitchChange,
  manualYaw,
  onYawChange,
  manualNod,
  onToggleNod,
  manualDistraction,
  onDistractionChange,
}) => {
  const scenarios: { id: ScenarioPreset; label: string; desc: string; badge: string; color: string }[] = [
    {
      id: 'ALERT_NORMAL',
      label: '1. Normal Driving',
      desc: 'EAR ~0.30, road-facing, normal blinking',
      badge: 'SAFE',
      color: 'hover:border-emerald-300 focus:ring-emerald-200',
    },
    {
      id: 'MICROSLEEP_DROWSY',
      label: '2. Microsleep Episodes',
      desc: 'EAR <0.16, PERCLOS rising, slow blinks',
      badge: 'DROWSY',
      color: 'hover:border-amber-300 focus:ring-amber-200',
    },
    {
      id: 'DISTRACTED_PHONE',
      label: '3. Phone Distraction',
      desc: 'Pitch -28° looking at lap, yaw left',
      badge: 'DISTRACTED',
      color: 'hover:border-blue-300 focus:ring-blue-200',
    },
    {
      id: 'YAWN_FATIGUE',
      label: '4. Yawning Cluster',
      desc: 'MAR >0.68 deep yawning, squinting eyes',
      badge: 'FATIGUE',
      color: 'hover:border-orange-300 focus:ring-orange-200',
    },
    {
      id: 'SEVERE_HEAD_DROP',
      label: '5. Severe Head Drop',
      desc: 'IMU nod jerk, closed eyes, emergency',
      badge: 'CRITICAL',
      color: 'hover:border-red-300 focus:ring-red-200',
    },
    {
      id: 'ERRATIC_IMU',
      label: '6. Erratic IMU Kinematics',
      desc: 'High acceleration oscillations, head sway',
      badge: 'IMU SPIKE',
      color: 'hover:border-purple-300 focus:ring-purple-200',
    },
  ];

  return (
    <div id="simulation-scenario-selector" className="glass-panel rounded-2xl p-4 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <PlayCircle className="w-4 h-4 text-cyan-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            RESEARCH SIMULATION INJECTOR & TESTING PRESETS
          </h3>
        </div>

        {/* Manual Precision Injection Toggle */}
        <button
          onClick={onToggleManualOverride}
          id="toggle-manual-override-btn"
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${
            manualOverride
              ? 'bg-purple-600 text-white border-purple-700 shadow-xs'
              : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>{manualOverride ? 'Manual Precision Mode: ON' : 'Manual Precision Mode'}</span>
        </button>
      </div>

      {/* Preset Scenario Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {scenarios.map((sc) => {
          const isSelected = !manualOverride && currentScenario === sc.id;
          return (
            <button
              key={sc.id}
              onClick={() => {
                if (manualOverride) onToggleManualOverride();
                onSelectScenario(sc.id);
              }}
              className={`p-2.5 rounded-xl border text-left transition-all ${sc.color} ${
                isSelected
                  ? 'bg-cyan-50/80 border-cyan-500 ring-2 ring-cyan-200 shadow-xs'
                  : 'bg-white/80 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-800 truncate">{sc.label}</span>
              </div>
              <p className="text-[10px] text-slate-500 line-clamp-2 leading-tight">
                {sc.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Manual Precision Control Sliders (If enabled) */}
      {manualOverride && (
        <div className="mt-3 pt-3 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 bg-purple-50/50 p-3 rounded-xl border border-purple-100 animate-in fade-in duration-200">
          {/* EAR */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="font-bold text-slate-700">EAR:</span>
              <span className="font-bold text-purple-700">{manualEar.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.08"
              max="0.38"
              step="0.01"
              value={manualEar}
              onChange={(e) => onEarChange(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
            />
          </div>

          {/* MAR */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="font-bold text-slate-700">MAR:</span>
              <span className="font-bold text-purple-700">{manualMar.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.15"
              max="0.85"
              step="0.02"
              value={manualMar}
              onChange={(e) => onMarChange(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
            />
          </div>

          {/* Pitch */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="font-bold text-slate-700">Pitch:</span>
              <span className="font-bold text-purple-700">{manualPitch}°</span>
            </div>
            <input
              type="range"
              min="-45"
              max="45"
              step="1"
              value={manualPitch}
              onChange={(e) => onPitchChange(parseInt(e.target.value, 10))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
            />
          </div>

          {/* Yaw */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="font-bold text-slate-700">Yaw:</span>
              <span className="font-bold text-purple-700">{manualYaw}°</span>
            </div>
            <input
              type="range"
              min="-50"
              max="50"
              step="1"
              value={manualYaw}
              onChange={(e) => onYawChange(parseInt(e.target.value, 10))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
            />
          </div>

          {/* Distraction State */}
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-700 font-mono">Gaze State:</span>
            <select
              value={manualDistraction}
              onChange={(e) => onDistractionChange(e.target.value as DistractionState)}
              className="w-full text-[11px] font-semibold bg-white border border-purple-200 rounded-md p-1 text-slate-800"
            >
              <option value="ROAD_FACING">ROAD FACING</option>
              <option value="LOOKING_LEFT">LOOKING LEFT</option>
              <option value="LOOKING_RIGHT">LOOKING RIGHT</option>
              <option value="LOOKING_DOWN">LOOKING DOWN</option>
              <option value="LOOKING_UP">LOOKING UP</option>
            </select>
          </div>

          {/* IMU Nod Jerk Button */}
          <div className="flex items-end">
            <button
              onClick={onToggleNod}
              className={`w-full py-1.5 px-2 rounded-md text-xs font-bold border transition-colors ${
                manualNod
                  ? 'bg-red-500 text-white border-red-600 animate-pulse'
                  : 'bg-white text-slate-700 border-purple-200 hover:bg-purple-100'
              }`}
            >
              {manualNod ? 'NOD JERK ACTIVE' : 'Trigger Nod Jerk'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
