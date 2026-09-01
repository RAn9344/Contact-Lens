import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  ShieldCheck, 
  AlertTriangle, 
  Smartphone, 
  MapPin, 
  Download, 
  Cpu, 
  Clock,
  Sparkles,
  Layers,
  FileSpreadsheet
} from 'lucide-react';
import { TelemetryPoint, AlertEvent, GpsLocation, RiskFactorWeights } from '../types';
import { RealTimeRiskGraph } from './RealTimeRiskGraph';

interface InsightsViewProps {
  telemetryHistory: TelemetryPoint[];
  alerts: AlertEvent[];
  gpsLocation: GpsLocation;
  weights: RiskFactorWeights;
  currentRiskScore: number;
}

export const InsightsView: React.FC<InsightsViewProps> = ({
  telemetryHistory,
  alerts,
  gpsLocation,
  weights,
  currentRiskScore,
}) => {
  // Statistics calculations
  const totalAlerts = alerts.length;
  const warningCount = alerts.filter((a) => a.level === 'WARNING').length;
  const highRiskCount = alerts.filter((a) => a.level === 'HIGH_RISK').length;
  const emergencyCount = alerts.filter((a) => a.level === 'EMERGENCY').length;

  const avgRisk = telemetryHistory.length > 0
    ? Math.round(telemetryHistory.reduce((acc, p) => acc + p.riskScore, 0) / telemetryHistory.length)
    : currentRiskScore;

  const maxRisk = telemetryHistory.length > 0
    ? Math.max(...telemetryHistory.map((p) => p.riskScore))
    : currentRiskScore;

  // Export Telemetry as CSV
  const handleExportCSV = () => {
    const headers = 'Timestamp,TimeLabel,RiskScore,EAR,PERCLOS,MAR,SpeedKmh,Level\n';
    const rows = telemetryHistory
      .map(
        (t) =>
          `${t.timestamp},${t.timeLabel},${t.riskScore},${t.ear.toFixed(3)},${t.perclos.toFixed(1)},${t.mar.toFixed(3)},${t.speedKmh},${t.level}`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `driver_fatigue_telemetry_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export JSON
  const handleExportJSON = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      gps: gpsLocation,
      weights,
      alerts,
      telemetry: telemetryHistory,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `driver_safety_session_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Welcome & Overview Header */}
      <div className="glass-panel rounded-3xl p-6 border border-slate-200/80 bg-white/90">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Sparkles className="w-4 h-4 text-cyan-600" />
              <span>DRIVER SAFETY OVERVIEW</span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
              Safety Insights & Session Analytics
            </h2>
            <p className="text-sm text-slate-600 font-medium mt-0.5">
              Live summary of driver fatigue markers, distraction incidents, and trip telemetry.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              id="export-csv-btn"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 shadow-2xs transition-all"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={handleExportJSON}
              id="export-json-btn"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-xs transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Export Session Data</span>
            </button>
          </div>
        </div>

        {/* 4 Summary Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {/* Average Risk Index */}
          <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-tight">Average Risk</span>
              <TrendingUp className="w-4 h-4 text-cyan-600" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              {avgRisk} <span className="text-xs text-slate-400 font-normal">/ 100</span>
            </p>
            <p className="text-[11px] text-slate-500 font-medium mt-1">
              Peak: {maxRisk} / 100 during trip
            </p>
          </div>

          {/* Today's Alert Count */}
          <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-tight">Total Alerts</span>
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              {totalAlerts}
            </p>
            <p className="text-[11px] text-slate-500 font-medium mt-1">
              {warningCount} Warning • {highRiskCount} High • {emergencyCount} SOS
            </p>
          </div>

          {/* Route & GPS Proximity */}
          <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-tight">Nearest Rest Stop</span>
              <MapPin className="w-4 h-4 text-red-500" />
            </div>
            <p className="text-base sm:text-lg font-extrabold text-slate-900 mt-2 truncate">
              {gpsLocation.nearestRestStop.distanceKm} km away
            </p>
            <p className="text-[11px] text-slate-500 font-medium mt-1 truncate">
              {gpsLocation.nearestRestStop.name} (~{gpsLocation.nearestRestStop.etaMin} mins)
            </p>
          </div>

          {/* Overall Safety Grade */}
          <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200">
            <div className="flex items-center justify-between text-emerald-800">
              <span className="text-xs font-bold uppercase tracking-tight">Driver Safety Score</span>
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-900 mt-2">
              {Math.max(0, 100 - avgRisk)}%
            </p>
            <p className="text-[11px] text-emerald-700 font-medium mt-1">
              {avgRisk < 30 ? 'Excellent Driver Focus' : 'Moderate Attention Drift'}
            </p>
          </div>
        </div>
      </div>

      {/* 60s Live Telemetry Chart */}
      <div className="glass-panel rounded-3xl p-6 border border-slate-200/80 bg-white/90">
        <RealTimeRiskGraph
          telemetryHistory={telemetryHistory}
          currentScore={currentRiskScore}
          riskLevel={avgRisk < 30 ? 'SAFE' : avgRisk < 60 ? 'WARNING' : 'HIGH_RISK'}
        />
      </div>

      {/* Research Model Architecture Overview Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel rounded-3xl p-6 border border-slate-200/80 bg-white/90 space-y-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-600" />
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
              Multi-Factor AI Pipeline Configuration
            </h3>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            The wearable smart glasses capture 468 facial landmark coordinates through the OV2640 camera and 6-axis kinematics via the MPU6050 accelerometer/gyroscope.
          </p>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100 font-medium">
              <span>Eye Closure (EAR + PERCLOS) Weight</span>
              <span className="font-mono font-bold text-slate-900">{weights.eyeClosurePerclos}%</span>
            </div>
            <div className="flex justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100 font-medium">
              <span>Blink Frequency & Duration Weight</span>
              <span className="font-mono font-bold text-slate-900">{weights.blinkBehavior}%</span>
            </div>
            <div className="flex justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100 font-medium">
              <span>Yawning Frequency (MAR) Weight</span>
              <span className="font-mono font-bold text-slate-900">{weights.yawning}%</span>
            </div>
            <div className="flex justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100 font-medium">
              <span>Head Pose (Pitch, Yaw, Roll) Weight</span>
              <span className="font-mono font-bold text-slate-900">{weights.headPose}%</span>
            </div>
            <div className="flex justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100 font-medium">
              <span>Distraction / Off-Road Gaze Weight</span>
              <span className="font-mono font-bold text-slate-900">{weights.distraction}%</span>
            </div>
            <div className="flex justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100 font-medium">
              <span>IMU Jerk & Head Tilt Motion Weight</span>
              <span className="font-mono font-bold text-slate-900">{weights.imuMovement}%</span>
            </div>
          </div>
        </div>

        {/* Emergency Dispatch & Location Context */}
        <div className="glass-panel rounded-3xl p-6 border border-slate-200/80 bg-white/90 space-y-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-red-600" />
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
              Location & Emergency Contacts
            </h3>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            In the event of critical micro-sleep, emergency coordinates and live fatigue metrics are transmitted over BLE and Cellular uplink.
          </p>

          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Current Location</span>
              <span className="font-bold text-slate-900">{gpsLocation.roadName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Coordinates</span>
              <span className="font-mono text-slate-700">{gpsLocation.latitude.toFixed(4)}° N, {gpsLocation.longitude.toFixed(4)}° W</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Driving Speed</span>
              <span className="font-bold text-slate-900">{gpsLocation.speedKmh} km/h</span>
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Emergency Safety Contact</span>
              <span className="font-bold text-slate-900">{gpsLocation.emergencyContact.name} ({gpsLocation.emergencyContact.relationship})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Contact Telephone</span>
              <span className="font-mono text-slate-700">{gpsLocation.emergencyContact.phone}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
