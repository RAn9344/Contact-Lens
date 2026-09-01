import React from 'react';
import { Sliders, X, RotateCcw, Volume2, Shield, Eye, Smartphone, Radio } from 'lucide-react';
import { RiskFactorWeights, SystemThresholds } from '../types';
import { DEFAULT_WEIGHTS, DEFAULT_THRESHOLDS } from '../utils/riskEngine';
import { audioAlertEngine } from '../utils/audioAlerts';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  weights: RiskFactorWeights;
  onWeightsChange: (w: RiskFactorWeights) => void;
  thresholds: SystemThresholds;
  onThresholdsChange: (t: SystemThresholds) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  weights,
  onWeightsChange,
  thresholds,
  onThresholdsChange,
}) => {
  if (!isOpen) return null;

  const totalWeight =
    weights.eyeClosurePerclos +
    weights.blinkBehavior +
    weights.yawning +
    weights.headPose +
    weights.distraction +
    weights.imuMovement;

  const handleResetDefaults = () => {
    onWeightsChange(DEFAULT_WEIGHTS);
    onThresholdsChange(DEFAULT_THRESHOLDS);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-cyan-500/20 text-cyan-400 rounded-xl border border-cyan-500/30">
              <Sliders className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold">SYSTEM PARAMETERS & RISK WEIGHT CALIBRATION</h2>
              <p className="text-xs text-slate-300">
                Tune Multi-Factor Weights, Biometric Thresholds, and Audio Alert Triggers
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* 1. Multi-Factor Weights Calibration */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-cyan-600" />
                <span>Multi-Factor Risk Weights (Sum = 100%)</span>
              </h4>
              <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded border ${
                totalWeight === 100 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'
              }`}>
                Total Weight: {totalWeight}%
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              {/* Eye Closure & PERCLOS */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Eye Closure / PERCLOS:</span>
                  <span className="font-mono font-bold text-cyan-700">{weights.eyeClosurePerclos}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="60"
                  step="5"
                  value={weights.eyeClosurePerclos}
                  onChange={(e) => onWeightsChange({ ...weights, eyeClosurePerclos: parseInt(e.target.value, 10) })}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-600"
                />
              </div>

              {/* Blink Behavior */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Blink Behavior:</span>
                  <span className="font-mono font-bold text-blue-700">{weights.blinkBehavior}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="30"
                  step="5"
                  value={weights.blinkBehavior}
                  onChange={(e) => onWeightsChange({ ...weights, blinkBehavior: parseInt(e.target.value, 10) })}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>

              {/* Yawning */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Yawning Detection:</span>
                  <span className="font-mono font-bold text-orange-700">{weights.yawning}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="30"
                  step="5"
                  value={weights.yawning}
                  onChange={(e) => onWeightsChange({ ...weights, yawning: parseInt(e.target.value, 10) })}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-600"
                />
              </div>

              {/* Head Pose */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Head Pose (Pitch/Yaw/Roll):</span>
                  <span className="font-mono font-bold text-emerald-700">{weights.headPose}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="30"
                  step="5"
                  value={weights.headPose}
                  onChange={(e) => onWeightsChange({ ...weights, headPose: parseInt(e.target.value, 10) })}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
              </div>

              {/* Distraction */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Distraction Off-Road:</span>
                  <span className="font-mono font-bold text-purple-700">{weights.distraction}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="30"
                  step="5"
                  value={weights.distraction}
                  onChange={(e) => onWeightsChange({ ...weights, distraction: parseInt(e.target.value, 10) })}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                />
              </div>

              {/* IMU Movement */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>IMU Head Kinematics:</span>
                  <span className="font-mono font-bold text-indigo-700">{weights.imuMovement}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="30"
                  step="5"
                  value={weights.imuMovement}
                  onChange={(e) => onWeightsChange({ ...weights, imuMovement: parseInt(e.target.value, 10) })}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>
            </div>
          </div>

          {/* 2. Biometric Thresholds */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-3 flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-purple-600" />
              <span>Biometric & Vision Thresholds</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              {/* EAR Threshold */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>EAR Closed Threshold:</span>
                  <span className="font-mono font-bold">{thresholds.earThreshold.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.15"
                  max="0.28"
                  step="0.01"
                  value={thresholds.earThreshold}
                  onChange={(e) => onThresholdsChange({ ...thresholds, earThreshold: parseFloat(e.target.value) })}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-600"
                />
              </div>

              {/* Eye Closure Duration */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Closure Duration Trigger:</span>
                  <span className="font-mono font-bold">{thresholds.earClosureDurationSec}s</span>
                </div>
                <input
                  type="range"
                  min="0.6"
                  max="3.0"
                  step="0.2"
                  value={thresholds.earClosureDurationSec}
                  onChange={(e) => onThresholdsChange({ ...thresholds, earClosureDurationSec: parseFloat(e.target.value) })}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-600"
                />
              </div>

              {/* MAR Threshold */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>MAR Yawn Threshold:</span>
                  <span className="font-mono font-bold">{thresholds.marThreshold.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.45"
                  max="0.75"
                  step="0.02"
                  value={thresholds.marThreshold}
                  onChange={(e) => onThresholdsChange({ ...thresholds, marThreshold: parseFloat(e.target.value) })}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-600"
                />
              </div>
            </div>
          </div>

          {/* 3. Audio & Haptic Diagnostic Tests */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-3 flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-emerald-600" />
              <span>Audio Synthesizer & Alert Diagnostics</span>
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                onClick={() => audioAlertEngine.playWarningBuzzer()}
                className="p-3 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-xl text-xs font-bold border border-amber-200 transition-colors"
              >
                Test Warning Beep
              </button>

              <button
                onClick={() => audioAlertEngine.playHighRiskAlarm()}
                className="p-3 bg-orange-50 hover:bg-orange-100 text-orange-800 rounded-xl text-xs font-bold border border-orange-200 transition-colors"
              >
                Test High Risk Alarm
              </button>

              <button
                onClick={() => audioAlertEngine.playEmergencySiren()}
                className="p-3 bg-red-50 hover:bg-red-100 text-red-800 rounded-xl text-xs font-bold border border-red-200 transition-colors"
              >
                Test Emergency Siren
              </button>

              <button
                onClick={() => audioAlertEngine.speakVoiceAlert("Warning: Driver fatigue indicator detected. Stay alert.")}
                className="p-3 bg-cyan-50 hover:bg-cyan-100 text-cyan-800 rounded-xl text-xs font-bold border border-cyan-200 transition-colors"
              >
                Test Voice Alert
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={handleResetDefaults}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            onClick={onClose}
            className="px-6 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs transition-colors"
          >
            Apply & Save
          </button>
        </div>
      </div>
    </div>
  );
};
