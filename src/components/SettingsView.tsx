import React from 'react';
import { 
  Sliders, 
  Moon, 
  Sun, 
  Bluetooth, 
  Battery, 
  Volume2, 
  ShieldCheck, 
  RotateCcw, 
  Cpu, 
  Info,
  Smartphone,
  Eye
} from 'lucide-react';
import { RiskFactorWeights, SystemThresholds, DeviceStatus } from '../types';
import { DEFAULT_WEIGHTS, DEFAULT_THRESHOLDS } from '../utils/riskEngine';

interface SettingsViewProps {
  weights: RiskFactorWeights;
  onWeightsChange: (weights: RiskFactorWeights) => void;
  thresholds: SystemThresholds;
  onThresholdsChange: (thresholds: SystemThresholds) => void;
  deviceStatus: DeviceStatus;
  themeMode: 'light' | 'dark';
  onToggleTheme: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  weights,
  onWeightsChange,
  thresholds,
  onThresholdsChange,
  deviceStatus,
  themeMode,
  onToggleTheme,
  isMuted,
  onToggleMute,
}) => {
  const handleWeightChange = (key: keyof RiskFactorWeights, val: number) => {
    onWeightsChange({
      ...weights,
      [key]: val,
    });
  };

  const handleThresholdChange = (key: keyof SystemThresholds, val: number) => {
    onThresholdsChange({
      ...thresholds,
      [key]: val,
    });
  };

  const handleResetDefaults = () => {
    onWeightsChange(DEFAULT_WEIGHTS);
    onThresholdsChange(DEFAULT_THRESHOLDS);
  };

  const totalWeight = (Object.values(weights) as number[]).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="glass-panel rounded-3xl p-6 border border-slate-200/80 bg-white/90">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Sliders className="w-4 h-4 text-cyan-600" />
              <span>SYSTEM SETTINGS & DEVICE PREFERENCES</span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
              Configuration & Hardware Management
            </h2>
            <p className="text-sm text-slate-600 font-medium mt-0.5">
              Customize driver fatigue sensitivities, threshold windows, and smart wearable preferences.
            </p>
          </div>

          <button
            onClick={handleResetDefaults}
            id="reset-settings-defaults-btn"
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 shadow-2xs transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>Reset Defaults</span>
          </button>
        </div>
      </div>

      {/* Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Device & Preferences */}
        <div className="space-y-6">
          {/* 1. Appearance & Theme */}
          <div className="glass-panel rounded-3xl p-6 border border-slate-200/80 bg-white/90 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-500" />
              <span>Display & Audio Preferences</span>
            </h3>

            <div className="space-y-3 text-xs">
              {/* Theme Mode */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                <div>
                  <p className="font-bold text-slate-800">Interface Theme</p>
                  <p className="text-slate-500">Choose between Clean Light and Dark visual modes.</p>
                </div>
                <button
                  onClick={onToggleTheme}
                  id="toggle-theme-btn"
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 shadow-2xs font-bold text-slate-800 hover:bg-slate-50 transition-all"
                >
                  {themeMode === 'light' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-500" />}
                  <span>{themeMode === 'light' ? 'Light Theme' : 'Dark Theme'}</span>
                </button>
              </div>

              {/* Audio Alerts */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                <div>
                  <p className="font-bold text-slate-800">Audio Tone & Synthesizer</p>
                  <p className="text-slate-500">Enable warning buzzers and speech cues for safety alerts.</p>
                </div>
                <button
                  onClick={onToggleMute}
                  id="settings-audio-mute-btn"
                  className={`px-3.5 py-1.5 rounded-xl font-bold border transition-all ${
                    isMuted
                      ? 'bg-slate-100 text-slate-500 border-slate-200'
                      : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  }`}
                >
                  {isMuted ? 'Muted' : 'Audio Active'}
                </button>
              </div>

              {/* Notification Cooldown */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex justify-between">
                  <span className="font-bold text-slate-800">Alert Cooldown Window</span>
                  <span className="font-mono font-bold text-cyan-600">{thresholds.alertCooldownSec}s</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="0.5"
                  value={thresholds.alertCooldownSec}
                  onChange={(e) => handleThresholdChange('alertCooldownSec', parseFloat(e.target.value))}
                  className="w-full accent-cyan-600"
                />
                <p className="text-[11px] text-slate-500">
                  Prevents repetitive audible alarm triggers within this duration.
                </p>
              </div>
            </div>
          </div>

          {/* 2. Smart Glasses Wearable Status */}
          <div className="glass-panel rounded-3xl p-6 border border-slate-200/80 bg-white/90 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <Bluetooth className="w-4 h-4 text-emerald-600" />
              <span>Smart Glasses Hardware Connection</span>
            </h3>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Device Model</span>
                <span className="font-bold text-slate-900">ESP32 Smart Wearable Glasses (v2.4)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">BLE GATT Status</span>
                <span className="font-bold text-emerald-600 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  {deviceStatus.bleConnected ? 'Connected & Streaming' : 'Disconnected'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Battery Level</span>
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Battery className="w-4 h-4 text-emerald-500" />
                  {deviceStatus.batteryPct}% (Healthy)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Signal Strength</span>
                <span className="font-mono text-slate-700">{deviceStatus.rssi} dBm (Optimal)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: AI Algorithm Thresholds & Multi-Factor Weights */}
        <div className="space-y-6">
          <div className="glass-panel rounded-3xl p-6 border border-slate-200/80 bg-white/90 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <Eye className="w-4 h-4 text-cyan-600" />
                <span>Detection Threshold Calibration</span>
              </h3>
              <span className="text-[11px] font-mono text-slate-400">Clinical Standards</span>
            </div>

            <div className="space-y-4 text-xs">
              {/* EAR Threshold */}
              <div className="space-y-1.5 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex justify-between">
                  <span className="font-bold text-slate-800">Eye Aspect Ratio (EAR) Threshold</span>
                  <span className="font-mono font-bold text-cyan-600">{thresholds.earThreshold}</span>
                </div>
                <input
                  type="range"
                  min="0.15"
                  max="0.30"
                  step="0.01"
                  value={thresholds.earThreshold}
                  onChange={(e) => handleThresholdChange('earThreshold', parseFloat(e.target.value))}
                  className="w-full accent-cyan-600"
                />
                <p className="text-[11px] text-slate-500">
                  Frames with EAR below this value indicate eye closure.
                </p>
              </div>

              {/* Eye Closure Duration */}
              <div className="space-y-1.5 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex justify-between">
                  <span className="font-bold text-slate-800">Drowsiness Duration Trigger</span>
                  <span className="font-mono font-bold text-cyan-600">{thresholds.earClosureDurationSec}s</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="3.0"
                  step="0.1"
                  value={thresholds.earClosureDurationSec}
                  onChange={(e) => handleThresholdChange('earClosureDurationSec', parseFloat(e.target.value))}
                  className="w-full accent-cyan-600"
                />
                <p className="text-[11px] text-slate-500">
                  Continuous eye closure exceeding this duration triggers an alert.
                </p>
              </div>

              {/* MAR Threshold */}
              <div className="space-y-1.5 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex justify-between">
                  <span className="font-bold text-slate-800">Mouth Aspect Ratio (MAR) Yawn Threshold</span>
                  <span className="font-mono font-bold text-cyan-600">{thresholds.marThreshold}</span>
                </div>
                <input
                  type="range"
                  min="0.40"
                  max="0.75"
                  step="0.02"
                  value={thresholds.marThreshold}
                  onChange={(e) => handleThresholdChange('marThreshold', parseFloat(e.target.value))}
                  className="w-full accent-cyan-600"
                />
              </div>

              {/* Distraction Timer */}
              <div className="space-y-1.5 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex justify-between">
                  <span className="font-bold text-slate-800">Gaze Distraction Duration</span>
                  <span className="font-mono font-bold text-cyan-600">{thresholds.distractionDurationSec}s</span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="5.0"
                  step="0.5"
                  value={thresholds.distractionDurationSec}
                  onChange={(e) => handleThresholdChange('distractionDurationSec', parseFloat(e.target.value))}
                  className="w-full accent-cyan-600"
                />
              </div>
            </div>
          </div>

          {/* Risk Factor Weights Calibration */}
          <div className="glass-panel rounded-3xl p-6 border border-slate-200/80 bg-white/90 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <Sliders className="w-4 h-4 text-purple-600" />
                <span>Multi-Factor Risk Weights</span>
              </h3>
              <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                totalWeight === 100 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                Sum: {totalWeight}%
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700">Eye Closure (EAR + PERCLOS)</span>
                  <span className="font-mono font-bold text-slate-900">{weights.eyeClosurePerclos}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="50"
                  value={weights.eyeClosurePerclos}
                  onChange={(e) => handleWeightChange('eyeClosurePerclos', parseInt(e.target.value))}
                  className="w-full accent-purple-600"
                />
              </div>

              <div className="space-y-1 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700">Blink Frequency</span>
                  <span className="font-mono font-bold text-slate-900">{weights.blinkBehavior}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="30"
                  value={weights.blinkBehavior}
                  onChange={(e) => handleWeightChange('blinkBehavior', parseInt(e.target.value))}
                  className="w-full accent-purple-600"
                />
              </div>

              <div className="space-y-1 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700">Yawning (MAR)</span>
                  <span className="font-mono font-bold text-slate-900">{weights.yawning}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="30"
                  value={weights.yawning}
                  onChange={(e) => handleWeightChange('yawning', parseInt(e.target.value))}
                  className="w-full accent-purple-600"
                />
              </div>

              <div className="space-y-1 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700">Head Pose (Pitch, Yaw, Roll)</span>
                  <span className="font-mono font-bold text-slate-900">{weights.headPose}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="30"
                  value={weights.headPose}
                  onChange={(e) => handleWeightChange('headPose', parseInt(e.target.value))}
                  className="w-full accent-purple-600"
                />
              </div>

              <div className="space-y-1 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700">Distraction / Off-Road Gaze</span>
                  <span className="font-mono font-bold text-slate-900">{weights.distraction}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="30"
                  value={weights.distraction}
                  onChange={(e) => handleWeightChange('distraction', parseInt(e.target.value))}
                  className="w-full accent-purple-600"
                />
              </div>

              <div className="space-y-1 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700">IMU Jerk & Head Motion</span>
                  <span className="font-mono font-bold text-slate-900">{weights.imuMovement}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="25"
                  value={weights.imuMovement}
                  onChange={(e) => handleWeightChange('imuMovement', parseInt(e.target.value))}
                  className="w-full accent-purple-600"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
