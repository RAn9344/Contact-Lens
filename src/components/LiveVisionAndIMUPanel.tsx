import React, { useRef, useEffect } from 'react';
import { Camera, Radio, Eye, EyeOff, Bluetooth, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { VisionFeatures, ImuData, FacialLandmarks } from '../types';
import { drawFacialLandmarks } from '../utils/faceLandmarkAnalyzer';

interface LiveVisionAndIMUPanelProps {
  vision: VisionFeatures | null;
  imu: ImuData | null;
  landmarks: FacialLandmarks | null;
  cameraActive: boolean;
  onStartCamera: () => void;
  onStopCamera: () => void;
  videoElementRef?: React.RefObject<HTMLVideoElement>;
  trackerStatus: 'off' | 'starting' | 'running' | 'error' | 'no-face';
  bleConnected: boolean;
  onConnectBle: () => void;
}

export const LiveVisionAndIMUPanel: React.FC<LiveVisionAndIMUPanelProps> = ({
  vision,
  imu,
  landmarks,
  cameraActive,
  onStartCamera,
  onStopCamera,
  videoElementRef,
  trackerStatus,
  bleConnected,
  onConnectBle,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imuCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Draw Face Mesh & HUD Overlays onto Video Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (cameraActive && landmarks && vision) {
      drawFacialLandmarks(ctx, landmarks, vision, canvas.width, canvas.height);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [landmarks, vision, cameraActive]);

  // Draw IMU 3D Orientation & G-Force Vectors
  useEffect(() => {
    const canvas = imuCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;

    if (!imu) {
      // Disconnected standby grid
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 40, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('STANDBY', cx, cy + 4);
      return;
    }

    ctx.textAlign = 'start';

    // Draw coordinate radar circle
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 45, 0, Math.PI * 2);
    ctx.arc(cx, cy, 25, 0, Math.PI * 2);
    ctx.stroke();

    // Crosshairs
    ctx.beginPath();
    ctx.moveTo(cx - 55, cy);
    ctx.lineTo(cx + 55, cy);
    ctx.moveTo(cx, cy - 55);
    ctx.lineTo(cx + cy, cy);
    ctx.stroke();

    // 3D Glass Frame Silhouette projected with Pitch and Roll
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(((imu.filteredRoll || 0) * Math.PI) / 180);

    const pitchOffset = (-(imu.filteredPitch || 0) / 40) * 22;

    // Smart Glasses Frame Graphic
    ctx.strokeStyle = imu.isNodding ? '#ef4444' : '#06b6d4';
    ctx.lineWidth = 2.5;

    // Left Lens
    ctx.strokeRect(-36, -12 + pitchOffset, 30, 20);
    // Right Lens
    ctx.strokeRect(6, -12 + pitchOffset, 30, 20);
    // Bridge
    ctx.beginPath();
    ctx.moveTo(-6, -2 + pitchOffset);
    ctx.lineTo(6, -2 + pitchOffset);
    ctx.stroke();

    ctx.restore();

    // G-Force Vector Needle
    const axScale = ((imu.ax || 0) / 2) * 40;
    const ayScale = ((imu.ay || 0) / 2) * 40;
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + axScale, cy + ayScale);
    ctx.stroke();

    ctx.fillStyle = '#6366f1';
    ctx.beginPath();
    ctx.arc(cx + axScale, cy + ayScale, 4, 0, Math.PI * 2);
    ctx.fill();

    // Telemetry stats text
    ctx.font = '9px JetBrains Mono, monospace';
    ctx.fillStyle = '#64748b';
    ctx.fillText(`AX: ${(imu.ax || 0).toFixed(2)}g`, 8, 16);
    ctx.fillText(`AY: ${(imu.ay || 0).toFixed(2)}g`, 8, 28);
    ctx.fillText(`AZ: ${(imu.az || 0).toFixed(2)}g`, 8, 40);

    ctx.fillText(`GX: ${(imu.gx || 0).toFixed(0)}°/s`, w - 70, 16);
    ctx.fillText(`GY: ${(imu.gy || 0).toFixed(0)}°/s`, w - 70, 28);
    ctx.fillText(`GZ: ${(imu.gz || 0).toFixed(0)}°/s`, w - 70, 40);
  }, [imu]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* 1. Camera / Real-Time MediaPipe Vision HUD */}
      <div id="live-vision-panel" className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-cyan-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              REAL-TIME CAMERA & MEDIAPIPE AI
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={cameraActive ? onStopCamera : onStartCamera}
              id="vision-panel-camera-toggle-btn"
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                cameraActive
                  ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs'
              }`}
            >
              {cameraActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{cameraActive ? 'Stop Camera' : 'Start Camera'}</span>
            </button>
          </div>
        </div>

        {/* Video & Canvas Stage */}
        <div className="relative w-full h-56 bg-slate-950 rounded-xl overflow-hidden flex items-center justify-center border border-slate-800 shadow-inner">
          {/* Live Video Feed */}
          <video
            ref={videoElementRef}
            autoPlay
            playsInline
            muted
            className={`absolute inset-0 w-full h-full object-cover ${cameraActive ? 'opacity-90' : 'hidden'}`}
          />

          {/* Overlay Canvas for Landmark Mesh and Face HUD */}
          <canvas
            ref={canvasRef}
            width={480}
            height={360}
            className={`absolute inset-0 w-full h-full pointer-events-none ${cameraActive ? 'block' : 'hidden'}`}
          />

          {/* Camera Inactive State */}
          {!cameraActive && (
            <div className="text-center p-6 flex flex-col items-center justify-center space-y-3 z-10">
              <div className="w-12 h-12 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400">
                <Camera className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-200">Camera is Off</p>
                <p className="text-xs text-slate-400 mt-1 max-w-xs">
                  Start device camera to activate local 468-point MediaPipe face tracking and fatigue risk calculations.
                </p>
              </div>
              <button
                onClick={onStartCamera}
                id="camera-standby-start-btn"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md transition-all active:scale-95 flex items-center gap-1.5"
              >
                <Eye className="w-4 h-4" />
                <span>Start Camera</span>
              </button>
            </div>
          )}

          {/* Active Camera HUD Overlays */}
          {cameraActive && (
            <>
              {/* Top Left Status Badge */}
              <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-slate-950/85 px-2.5 py-1 rounded-md text-[11px] font-mono text-cyan-300 border border-cyan-500/30 backdrop-blur-xs z-10">
                <span className={`w-2 h-2 rounded-full ${landmarks?.faceFound ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400 animate-ping'}`} />
                <span>{landmarks?.faceFound ? 'FACE TRACKED (468 PTS)' : 'SEARCHING FOR FACE...'}</span>
              </div>

              {/* Bottom Left AI Real-Time Metrics */}
              {vision && landmarks?.faceFound && (
                <div className="absolute bottom-2 left-2 bg-slate-950/85 px-2.5 py-1.5 rounded-md text-[10px] font-mono text-slate-200 border border-slate-800 backdrop-blur-xs flex items-center gap-3 z-10">
                  <span>EAR: <strong className={vision.isEyeClosed ? 'text-red-400' : 'text-emerald-400'}>{vision.ear.toFixed(2)}</strong></span>
                  <span>MAR: <strong className={vision.isYawning ? 'text-amber-400' : 'text-slate-300'}>{vision.mar.toFixed(2)}</strong></span>
                  <span>PERCLOS: <strong>{vision.perclos.toFixed(1)}%</strong></span>
                </div>
              )}

              {/* Bottom Right Head Orientation */}
              {vision && landmarks?.faceFound && (
                <div className="absolute bottom-2 right-2 bg-slate-950/85 px-2.5 py-1.5 rounded-md text-[10px] font-mono text-slate-300 border border-slate-800 backdrop-blur-xs z-10">
                  P:{vision.headPitch}° Y:{vision.headYaw}° R:{vision.headRoll}°
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* 2. MPU6050 IMU Kinematics 3D Stage */}
      <div id="imu-kinematics-panel" className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-indigo-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              ESP32 MPU6050 6-AXIS IMU SENSOR
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onConnectBle}
              id="imu-ble-connect-btn"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${
                bleConnected 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              <Bluetooth className="w-3.5 h-3.5 text-indigo-600" />
              <span>{bleConnected ? 'BLE Connected' : 'Pair BLE Hardware'}</span>
            </button>
          </div>
        </div>

        {/* IMU Stage */}
        <div className="relative w-full h-56 bg-slate-50 rounded-xl overflow-hidden flex items-center justify-center border border-slate-200">
          <canvas
            ref={imuCanvasRef}
            width={320}
            height={220}
            className="w-full h-full block"
          />

          {imu ? (
            <div className="absolute bottom-2 left-2 flex items-center gap-3 text-[10px] font-mono text-slate-700 bg-white/95 px-2.5 py-1 rounded-md border border-slate-200 shadow-2xs">
              <span>TILT: <strong>{imu.headTiltAngle}°</strong></span>
              <span>|A|: <strong>{imu.accMagnitude}g</strong></span>
              <span>NODS: <strong>{imu.nodCount}</strong></span>
              {imu.isNodding && <span className="text-red-600 font-bold animate-pulse">⚠️ NOD JERK</span>}
            </div>
          ) : (
            <div className="absolute inset-0 bg-slate-50/90 flex flex-col items-center justify-center p-4 text-center">
              <Bluetooth className="w-8 h-8 text-indigo-500 mb-2" />
              <p className="text-xs font-bold text-slate-700">ESP32 Hardware Disconnected</p>
              <p className="text-[11px] text-slate-500 max-w-xs mt-0.5">
                Connect Smart Glasses via Web Bluetooth to stream real 6-axis MPU6050 accelerometer & gyroscope data.
              </p>
              <button
                onClick={onConnectBle}
                className="mt-2.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-all flex items-center gap-1.5"
              >
                <Bluetooth className="w-3.5 h-3.5" />
                <span>Pair ESP32 Device</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
