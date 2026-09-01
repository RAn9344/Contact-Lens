/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Header, ActiveTab } from './components/Header';
import { UserFriendlyHeroCard } from './components/UserFriendlyHeroCard';
import { SimplifiedFactorGrid } from './components/SimplifiedFactorGrid';
import { FactorContributionChart } from './components/FactorContributionChart';
import { RealTimeRiskGraph } from './components/RealTimeRiskGraph';
import { LiveVisionAndIMUPanel } from './components/LiveVisionAndIMUPanel';
import { AIExplainabilityCard } from './components/AIExplainabilityCard';
import { DeviceStatusCard } from './components/DeviceStatusCard';
import { InsightsView } from './components/InsightsView';
import { AlertsView } from './components/AlertsView';
import { SettingsView } from './components/SettingsView';
import { ToastNotification, ToastMessage } from './components/ToastNotification';

import { GpsEmergencyModal } from './components/GpsEmergencyModal';
import { AnalyticsModal } from './components/AnalyticsModal';
import { MLArchitectureModal } from './components/MLArchitectureModal';
import { FirmwareModal } from './components/FirmwareModal';
import { SettingsModal } from './components/SettingsModal';

import { 
  VisionFeatures, 
  ImuData, 
  FacialLandmarks, 
  RiskFactorWeights, 
  SystemThresholds, 
  DeviceStatus, 
  AlertEvent, 
  TelemetryPoint, 
  GpsLocation, 
  RiskLevel,
  DriverState
} from './types';

import { DEFAULT_WEIGHTS, DEFAULT_THRESHOLDS, evaluateRiskEngine } from './utils/riskEngine';
import { realFaceTracker } from './utils/realFaceTracker';
import { audioAlertEngine } from './utils/audioAlerts';
import { esp32BleBridge } from './utils/esp32BleBridge';

export default function App() {
  // Navigation & Theme
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');

  // Config & Parameters
  const [weights, setWeights] = useState<RiskFactorWeights>(DEFAULT_WEIGHTS);
  const [thresholds, setThresholds] = useState<SystemThresholds>(DEFAULT_THRESHOLDS);

  // Real-Time Camera & Tracking State
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [faceDetected, setFaceDetected] = useState<boolean>(false);
  const [trackerStatus, setTrackerStatus] = useState<'off' | 'starting' | 'running' | 'error' | 'no-face'>('off');
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Live Real Biometrics & IMU Telemetry (Null when disconnected/off)
  const [vision, setVision] = useState<VisionFeatures | null>(null);
  const [imu, setImu] = useState<ImuData | null>(null);
  const [landmarks, setLandmarks] = useState<FacialLandmarks | null>(null);
  
  // Evaluated Risk State (Null when camera is off/no face)
  const [riskScore, setRiskScore] = useState<number | null>(null);
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('SAFE');
  const [driverState, setDriverState] = useState<DriverState>('ALERT');
  const [contributions, setContributions] = useState<any[]>([]);
  const [explainability, setExplainability] = useState<any>({
    riskScore: 0,
    primaryRiskReason: 'Camera Standby',
    summarySentence: 'Camera is currently off. Start camera to begin real-time driver fatigue monitoring.',
    topContributors: [],
    temporalPersistenceSec: 0,
    recommendation: 'Start camera and position face in front of the lens.',
  });

  // Rolling Histories
  const [telemetryHistory, setTelemetryHistory] = useState<TelemetryPoint[]>([]);
  const [alerts, setAlerts] = useState<AlertEvent[]>([]);

  // Intelligent Toast Notifications
  const [activeToast, setActiveToast] = useState<ToastMessage | null>(null);
  const prevRiskLevelRef = useRef<RiskLevel>('SAFE');

  // System & Hardware State
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus>({
    esp32Connected: false,
    cameraActive: false,
    imuActive: false,
    bleConnected: false,
    batteryPct: 85,
    rssi: -62,
    lastPacketTimestamp: Date.now(),
    firmwareVersion: 'v2.4-PICO',
    vibrationMotorOn: false,
    buzzerOn: false,
    mode: 'HARDWARE',
  });

  const [gpsLocation] = useState<GpsLocation>({
    latitude: 37.77492,
    longitude: -122.41941,
    altitudeMeters: 48,
    speedKmh: 88,
    headingDeg: 142,
    roadName: 'Interstate 280 Southbound - Mile 42.4',
    city: 'San Francisco, CA',
    nearestRestStop: {
      name: 'Crystal Springs Safety Rest Area',
      distanceKm: 4.8,
      etaMin: 4,
    },
    emergencyContact: {
      name: 'Sarah Chen',
      phone: '+1 (415) 555-0199',
      relationship: 'Fleet Safety Manager',
    },
  });

  // UI Control States
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Modals
  const [showEmergencyModal, setShowEmergencyModal] = useState<boolean>(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState<boolean>(false);
  const [showMLArchModal, setShowMLArchModal] = useState<boolean>(false);
  const [showFirmwareModal, setShowFirmwareModal] = useState<boolean>(false);
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);

  // Alert cooldown ref to avoid spamming
  const lastAlertDispatchedRef = useRef<{ level: RiskLevel; time: number }>({ level: 'SAFE', time: 0 });

  // Handle Theme Toggle
  const handleToggleTheme = () => {
    setThemeMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Sync theme class to document element
  useEffect(() => {
    if (themeMode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [themeMode]);

  // Handle Audio Mute
  const handleToggleMute = useCallback(() => {
    const next = !isMuted;
    setIsMuted(next);
    audioAlertEngine.setMuted(next);
  }, [isMuted]);

  // Handle BLE Connection with ESP32 Hardware
  const handleConnectBle = async () => {
    try {
      const success = await esp32BleBridge.connectRealHardware();
      if (success) {
        setDeviceStatus((prev) => ({
          ...prev,
          esp32Connected: true,
          bleConnected: true,
          imuActive: true,
        }));
        setActiveToast({
          id: `toast-${Date.now()}`,
          level: 'SAFE',
          title: 'ESP32 Connected',
          message: 'Smart glasses BLE GATT paired successfully. Streaming MPU6050 IMU data.',
          timestamp: Date.now(),
        });
      }
    } catch (err: any) {
      console.warn('BLE Connection info:', err);
    }
  };

  // Subscribe to ESP32 BLE bridge data stream
  useEffect(() => {
    const unsubscribe = esp32BleBridge.onData((packet) => {
      setImu({
        ax: packet.ax,
        ay: packet.ay,
        az: packet.az,
        gx: packet.gx,
        gy: packet.gy,
        gz: packet.gz,
        filteredPitch: packet.pitch,
        filteredRoll: packet.roll,
        headTiltAngle: Math.round(Math.sqrt(packet.pitch * packet.pitch + packet.roll * packet.roll)),
        accMagnitude: Number(Math.sqrt(packet.ax * packet.ax + packet.ay * packet.ay + packet.az * packet.az).toFixed(2)),
        isNodding: packet.nodJerk,
        nodCount: packet.nodCount || 0,
        suddenMovement: Math.abs(packet.gx) > 90 || Math.abs(packet.gy) > 90,
      });

      setDeviceStatus((prev) => ({
        ...prev,
        esp32Connected: true,
        bleConnected: true,
        batteryPct: packet.batteryPct || prev.batteryPct,
        rssi: packet.rssi || prev.rssi,
        lastPacketTimestamp: Date.now(),
      }));
    });

    return () => unsubscribe();
  }, []);

  // START CAMERA: Real MediaPipe FaceLandmarker Stream
  const handleStartCamera = useCallback(async () => {
    setTrackerStatus('starting');
    try {
      let videoEl = videoRef.current;
      if (!videoEl) {
        const v = document.createElement('video');
        v.autoplay = true;
        v.playsInline = true;
        v.muted = true;
        videoEl = v;
      }

      await realFaceTracker.start(videoEl, {
        onFrame: ({ vision: vis, landmarks: land, faceFound: found }) => {
          if (found && vis && land) {
            setVision(vis);
            setLandmarks(land);
            setFaceDetected(true);
            setTrackerStatus('running');
          } else {
            setVision(null);
            setLandmarks(null);
            setFaceDetected(false);
            setTrackerStatus('no-face');
          }
        },
        onStatusChange: (status, errorMsg) => {
          if (status === 'RUNNING') {
            setTrackerStatus('running');
            setCameraActive(true);
            setDeviceStatus((prev) => ({ ...prev, cameraActive: true }));
          } else if (status === 'LOADING_MODEL' || status === 'REQUESTING_CAMERA') {
            setTrackerStatus('starting');
          } else if (status === 'ERROR' || status === 'PERMISSION_DENIED') {
            setTrackerStatus('error');
            setCameraActive(false);
            setDeviceStatus((prev) => ({ ...prev, cameraActive: false }));
            if (errorMsg) {
              setActiveToast({
                id: `toast-${Date.now()}`,
                level: 'WARNING',
                title: 'Camera Access Error',
                message: errorMsg,
                timestamp: Date.now(),
              });
            }
          } else if (status === 'OFF') {
            setTrackerStatus('off');
            setCameraActive(false);
            setDeviceStatus((prev) => ({ ...prev, cameraActive: false }));
          }
        },
      });

      setCameraActive(true);
      setDeviceStatus((prev) => ({ ...prev, cameraActive: true }));
    } catch (e: any) {
      console.error('Failed to start camera:', e);
      setTrackerStatus('error');
      setCameraActive(false);
    }
  }, []);

  // STOP CAMERA
  const handleStopCamera = useCallback(() => {
    realFaceTracker.stop();
    setCameraActive(false);
    setFaceDetected(false);
    setVision(null);
    setLandmarks(null);
    setRiskScore(null);
    setTrackerStatus('off');
    setDeviceStatus((prev) => ({ ...prev, cameraActive: false }));
  }, []);

  // Evaluate Risk Engine whenever vision or imu changes
  useEffect(() => {
    if (!cameraActive || !faceDetected || !vision) {
      setRiskScore(null);
      setRiskLevel('SAFE');
      setDriverState('ALERT');
      setContributions([]);
      setExplainability({
        riskScore: 0,
        primaryRiskReason: cameraActive ? 'Face Not Detected' : 'Camera Off',
        summarySentence: cameraActive
          ? 'Searching for driver face in camera field of view...'
          : 'Camera is currently off. Start camera to begin real-time driver fatigue monitoring.',
        topContributors: [],
        temporalPersistenceSec: 0,
        recommendation: cameraActive
          ? 'Align face with the camera preview to begin continuous tracking.'
          : 'Press "Start Camera" to activate real-time AI face tracking.',
      });
      return;
    }

    // Run Real-Time Multi-Factor Risk Assessment
    const result = evaluateRiskEngine(vision, imu, weights, thresholds);
    setRiskScore(result.rawCombinedScore);
    setRiskLevel(result.riskLevel);
    setDriverState(result.driverState);
    setContributions(result.contributions);
    setExplainability(result.explainability);

    // Trigger Toast Notification on critical risk state change
    if (result.riskLevel !== prevRiskLevelRef.current) {
      prevRiskLevelRef.current = result.riskLevel;
      if (result.riskLevel === 'WARNING') {
        setActiveToast({
          id: `toast-${Date.now()}`,
          level: 'WARNING',
          title: 'Caution: Fatigue Signs Detected',
          message: 'EAR drop or head tilt observed. Please maintain alertness.',
          timestamp: Date.now(),
        });
      } else if (result.riskLevel === 'HIGH_RISK') {
        setActiveToast({
          id: `toast-${Date.now()}`,
          level: 'HIGH_RISK',
          title: 'High Fatigue Alert',
          message: 'Smart glasses vibration active. Consider taking a rest break.',
          timestamp: Date.now(),
        });
      } else if (result.riskLevel === 'EMERGENCY') {
        setActiveToast({
          id: `toast-${Date.now()}`,
          level: 'EMERGENCY',
          title: 'Emergency: Severe Micro-Sleep',
          message: 'Prolonged eye closure detected! Buzzer & SOS alert triggered.',
          timestamp: Date.now(),
        });
      }
    }

    // Append to 60s Rolling Telemetry Buffer
    const now = Date.now();
    const timeStr = new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    setTelemetryHistory((prev) => {
      const next = [
        ...prev,
        {
          timestamp: now,
          timeLabel: timeStr,
          riskScore: result.rawCombinedScore || 0,
          ear: vision.ear,
          perclos: vision.perclos,
          mar: vision.mar,
          speedKmh: gpsLocation.speedKmh,
          level: result.riskLevel,
        },
      ];
      return next.length > 60 ? next.slice(next.length - 60) : next;
    });

    // Hardware Alert & Actuator Dispatch
    const nowSec = now / 1000;
    const cooldownSec = thresholds.alertCooldownSec || 4.0;
    const canAlert = nowSec - lastAlertDispatchedRef.current.time > cooldownSec;

    if (result.riskLevel !== 'SAFE' && canAlert) {
      lastAlertDispatchedRef.current = { level: result.riskLevel, time: nowSec };

      if (result.riskLevel === 'WARNING') {
        setDeviceStatus((prev) => ({ ...prev, vibrationMotorOn: true, buzzerOn: false }));
        audioAlertEngine.playWarningBuzzer();
        audioAlertEngine.triggerDeviceHaptic([250]);
        esp32BleBridge.sendAlertCommand('ALERT_WARNING');
        setTimeout(() => setDeviceStatus((prev) => ({ ...prev, vibrationMotorOn: false })), 1000);
      } else if (result.riskLevel === 'HIGH_RISK') {
        setDeviceStatus((prev) => ({ ...prev, vibrationMotorOn: true, buzzerOn: true }));
        audioAlertEngine.playHighRiskAlarm();
        audioAlertEngine.triggerDeviceHaptic([300, 150, 300]);
        esp32BleBridge.sendAlertCommand('ALERT_HIGH_RISK');
        setTimeout(() => setDeviceStatus((prev) => ({ ...prev, vibrationMotorOn: false, buzzerOn: false })), 2000);
      } else if (result.riskLevel === 'EMERGENCY') {
        setDeviceStatus((prev) => ({ ...prev, vibrationMotorOn: true, buzzerOn: true }));
        audioAlertEngine.playEmergencySiren();
        esp32BleBridge.sendAlertCommand('ALERT_EMERGENCY');
        setShowEmergencyModal(true);
      }

      // Add to Alert Event Timeline
      const newAlert: AlertEvent = {
        id: `alert-${now}`,
        timestamp: new Date(now),
        level: result.riskLevel,
        riskScore: result.rawCombinedScore || 0,
        triggerReason: result.explainability.summarySentence,
        factors: {
          ear: vision.ear,
          perclos: vision.perclos,
          mar: vision.mar,
          isYawning: vision.isYawning,
          headTilt: imu?.headTiltAngle || 0,
          distraction: vision.distractionState,
          isNodding: imu?.isNodding || false,
        },
        dispatchedToESP32: true,
      };

      setAlerts((prev) => [newAlert, ...prev.slice(0, 24)]);
    }
  }, [vision, imu, cameraActive, faceDetected, weights, thresholds, gpsLocation.speedKmh]);

  // Actuator Test Handlers
  const handleTestVibration = () => {
    setDeviceStatus((prev) => ({ ...prev, vibrationMotorOn: true }));
    audioAlertEngine.triggerDeviceHaptic([200, 100, 200]);
    esp32BleBridge.sendAlertCommand('ALERT_WARNING');
    setTimeout(() => {
      setDeviceStatus((prev) => ({ ...prev, vibrationMotorOn: false }));
    }, 1200);
  };

  const handleTestBuzzer = () => {
    setDeviceStatus((prev) => ({ ...prev, buzzerOn: true }));
    audioAlertEngine.playWarningBuzzer();
    esp32BleBridge.sendAlertCommand('BUZZER_ON');
    setTimeout(() => {
      setDeviceStatus((prev) => ({ ...prev, buzzerOn: false }));
    }, 1000);
  };

  // Clear Alerts
  const handleClearAlerts = () => {
    setAlerts([]);
  };

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${
      themeMode === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Top Application Navigation & Telemetry Bar */}
      <Header
        deviceStatus={deviceStatus}
        riskLevel={riskLevel}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        alertCount={alerts.length}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onToggleMode={handleConnectBle}
        themeMode={themeMode}
        onToggleTheme={handleToggleTheme}
        onOpenMLArch={() => setShowMLArchModal(true)}
        onOpenFirmware={() => setShowFirmwareModal(true)}
        onTriggerEmergency={() => setShowEmergencyModal(true)}
        useWebcam={cameraActive}
        onToggleWebcam={cameraActive ? handleStopCamera : handleStartCamera}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-6">
        {/* TAB 1: SAFETY DASHBOARD (User-Friendly Simple Main Screen) */}
        {activeTab === 'home' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Top Primary Hero: Driver Safety Status with Camera Controls */}
            <UserFriendlyHeroCard
              score={riskScore}
              level={riskLevel}
              driverState={driverState}
              vision={vision}
              imu={imu}
              cameraActive={cameraActive}
              faceDetected={faceDetected}
              onStartCamera={handleStartCamera}
              onStopCamera={handleStopCamera}
              explainability={explainability}
              contributions={contributions}
              onTriggerEmergency={() => setShowEmergencyModal(true)}
            />

            {/* 6 Clean Simplified Biometric Factor Cards */}
            <section aria-label="Simplified AI Factor Grid">
              <SimplifiedFactorGrid vision={vision} imu={imu} showDetails={false} />
            </section>

            {/* Live Camera Feed & Hardware Kinematics Stage */}
            <LiveVisionAndIMUPanel
              vision={vision}
              imu={imu}
              landmarks={landmarks}
              cameraActive={cameraActive}
              onStartCamera={handleStartCamera}
              onStopCamera={handleStopCamera}
              videoElementRef={videoRef}
              trackerStatus={trackerStatus}
              bleConnected={deviceStatus.bleConnected}
              onConnectBle={handleConnectBle}
            />

            {/* Live Telemetry Trend & Device Health Snapshot */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7">
                <RealTimeRiskGraph
                  telemetryHistory={telemetryHistory}
                  currentScore={riskScore || 0}
                  riskLevel={riskLevel}
                />
              </div>
              <div className="lg:col-span-5">
                <DeviceStatusCard
                  deviceStatus={deviceStatus}
                  onTestVibration={handleTestVibration}
                  onTestBuzzer={handleTestBuzzer}
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LIVE AI MONITOR & CAMERA (Research Vision HUD, 3D Pose, Kinematics) */}
        {activeTab === 'monitor' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Live MediaPipe Camera Mesh & MPU6050 Kinematics Canvas */}
            <LiveVisionAndIMUPanel
              vision={vision}
              imu={imu}
              landmarks={landmarks}
              cameraActive={cameraActive}
              onStartCamera={handleStartCamera}
              onStopCamera={handleStopCamera}
              videoElementRef={videoRef}
              trackerStatus={trackerStatus}
              bleConnected={deviceStatus.bleConnected}
              onConnectBle={handleConnectBle}
            />

            {/* 6 Detailed Factor Cards */}
            <SimplifiedFactorGrid vision={vision} imu={imu} showDetails={true} />

            {/* Explainability & Factor Contribution Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6">
                <AIExplainabilityCard
                  explainability={explainability}
                  riskLevel={riskLevel}
                />
              </div>
              <div className="lg:col-span-6">
                <FactorContributionChart
                  contributions={contributions}
                  totalScore={riskScore || 0}
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TRIP INSIGHTS & ANALYTICS */}
        {activeTab === 'insights' && (
          <InsightsView
            telemetryHistory={telemetryHistory}
            alerts={alerts}
            gpsLocation={gpsLocation}
            weights={weights}
            currentRiskScore={riskScore || 0}
          />
        )}

        {/* TAB 4: ALERT TIMELINE & ACTUATORS */}
        {activeTab === 'alerts' && (
          <AlertsView
            alerts={alerts}
            onClearAlerts={handleClearAlerts}
            deviceStatus={deviceStatus}
            onTestVibration={handleTestVibration}
            onTestBuzzer={handleTestBuzzer}
          />
        )}

        {/* TAB 5: SETTINGS & SENSITIVITY CALIBRATION */}
        {activeTab === 'settings' && (
          <SettingsView
            weights={weights}
            onWeightsChange={setWeights}
            thresholds={thresholds}
            onThresholdsChange={setThresholds}
            deviceStatus={deviceStatus}
            themeMode={themeMode}
            onToggleTheme={handleToggleTheme}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
          />
        )}
      </main>

      {/* Floating Toast Notification */}
      <ToastNotification
        toast={activeToast}
        onDismiss={() => setActiveToast(null)}
      />

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xs py-4 mt-8 text-center text-xs text-slate-500 dark:text-slate-400 transition-colors">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-medium">
            AI Smart Wearable Glasses Research Prototype • Real-Time Camera Driver Fatigue Detection & Emergency Response
          </p>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
            Pipeline: MediaPipe FaceLandmarker (468 pts) + Real-Time EAR/MAR/PERCLOS + MPU6050 BLE
          </p>
        </div>
      </footer>

      {/* Modals */}
      <GpsEmergencyModal
        isOpen={showEmergencyModal}
        onClose={() => setShowEmergencyModal(false)}
        riskScore={riskScore || 0}
        riskLevel={riskLevel}
        gpsLocation={gpsLocation}
      />

      <AnalyticsModal
        isOpen={showAnalyticsModal}
        onClose={() => setShowAnalyticsModal(false)}
        telemetryHistory={telemetryHistory}
        alerts={alerts}
      />

      <MLArchitectureModal
        isOpen={showMLArchModal}
        onClose={() => setShowMLArchModal(false)}
      />

      <FirmwareModal
        isOpen={showFirmwareModal}
        onClose={() => setShowFirmwareModal(false)}
      />

      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        weights={weights}
        onWeightsChange={setWeights}
        thresholds={thresholds}
        onThresholdsChange={setThresholds}
      />
    </div>
  );
}
