import React, { useState } from 'react';
import { Cpu, X, GitBranch, Layers, Network, CheckCircle2, Code2, Copy, Check } from 'lucide-react';

interface MLArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MLArchitectureModal: React.FC<MLArchitectureModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const featureImportance = [
    { name: 'PERCLOS (30s Window)', importance: 0.32, color: 'bg-red-500' },
    { name: 'Continuous Eye Closure Duration', importance: 0.22, color: 'bg-orange-500' },
    { name: 'MPU6050 Head Nodding Kinematics', importance: 0.16, color: 'bg-amber-500' },
    { name: 'MAR Yawn Event & Duration', importance: 0.14, color: 'bg-purple-500' },
    { name: 'Head Pitch / Downward Tilt', importance: 0.10, color: 'bg-cyan-500' },
    { name: 'Gaze Distraction Offset', importance: 0.06, color: 'bg-blue-500' },
  ];

  const pythonSampleCode = `# ==============================================================================
# RESEARCH ML PIPELINE: DRIVER FATIGUE RISK CLASSIFICATION (XGBoost + LSTM)
# ==============================================================================
import xgboost as xgb
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, roc_auc_score

# 1. Feature Vector Representation (6 Primary Engineered Features)
# X = [EAR, PERCLOS, Blink_Rate, MAR, Head_Pitch, IMU_Acc_Mag]
# y = [0: Safe, 1: Warning, 2: High Risk, 3: Emergency]

def train_fatigue_xgboost(X_train, y_train):
    model = xgb.XGBClassifier(
        n_estimators=150,
        max_depth=5,
        learning_rate=0.05,
        objective='multi:softprob',
        num_class=4,
        eval_metric='mlogloss',
        random_state=42
    )
    model.fit(X_train, y_train)
    return model

# 2. Real-time Inference Server (FastAPI Endpoint)
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="Smart Glasses Driver Safety AI Service")

class TelemetryPayload(BaseModel):
    ear: float
    perclos: float
    blink_rate: float
    mar: float
    head_pitch: float
    imu_acc_mag: float

@app.post("/api/v1/predict-risk")
async def predict_risk(data: TelemetryPayload):
    feature_vector = np.array([[
        data.ear, data.perclos, data.blink_rate,
        data.mar, data.head_pitch, data.imu_acc_mag
    ]])
    probabilities = model.predict_proba(feature_vector)[0]
    predicted_class = int(np.argmax(probabilities))
    risk_score = float(np.dot(probabilities, [15.0, 45.0, 70.0, 95.0]))
    
    return {
        "risk_score": round(risk_score, 1),
        "class_id": predicted_class,
        "class_label": ["SAFE", "WARNING", "HIGH_RISK", "EMERGENCY"][predicted_class],
        "confidence": float(np.max(probabilities))
    }`;

  const handleCopy = () => {
    navigator.clipboard.writeText(pythonSampleCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-purple-900 to-indigo-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-500/20 text-purple-300 rounded-xl border border-purple-500/30">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold">ADVANCED MACHINE LEARNING ARCHITECTURE</h2>
              <p className="text-xs text-purple-200">
                Rule-Based Engine Transition to Supervised ML & Temporal LSTM Models
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-purple-800/60 hover:bg-purple-800 text-purple-200 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* AI Model Status Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900">Weighted Rule Engine</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              </div>
              <p className="text-sm font-bold text-emerald-700 mt-1">ACTIVE RUNTIME</p>
              <p className="text-[11px] text-emerald-600 mt-0.5">Deterministic 6-Factor Hysteresis</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-900">XGBoost / Random Forest</span>
                <span className="w-2 h-2 rounded-full bg-purple-500" />
              </div>
              <p className="text-sm font-bold text-purple-700 mt-1">ML READY FOR TRAINING</p>
              <p className="text-[11px] text-purple-600 mt-0.5">Tabular Sensor + Vision Classification</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-900">Temporal LSTM Sequence</span>
                <span className="w-2 h-2 rounded-full bg-blue-400" />
              </div>
              <p className="text-sm font-bold text-blue-700 mt-1">FUTURE RESEARCH MODULE</p>
              <p className="text-[11px] text-blue-600 mt-0.5">Early Microsleep Prediction (15-30s)</p>
            </div>
          </div>

          {/* Feature Importance Vector */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-purple-600" />
              <span>Gini Feature Importance Vector (Scikit-Learn / XGBoost)</span>
            </h4>
            <div className="space-y-2.5 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              {featureImportance.map((f) => (
                <div key={f.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span>{f.name}</span>
                    <span className="font-mono font-bold text-slate-900">{(f.importance * 100).toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${f.color}`}
                      style={{ width: `${f.importance * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Python Training Code Snippet */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-cyan-600" />
                <span>Python Backend Service & Inference Engine (`fastapi_ml_server.py`)</span>
              </h4>
              <button
                onClick={handleCopy}
                className="text-xs font-semibold text-purple-700 hover:text-purple-900 flex items-center gap-1 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Code'}</span>
              </button>
            </div>
            <pre className="p-4 bg-slate-900 text-slate-100 rounded-2xl text-xs font-mono overflow-x-auto max-h-56 border border-slate-800">
              {pythonSampleCode}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 bg-slate-100 rounded-xl transition-colors"
          >
            Close ML Architecture
          </button>
        </div>
      </div>
    </div>
  );
};
