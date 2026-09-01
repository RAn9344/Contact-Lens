export type RiskLevel = 'SAFE' | 'WARNING' | 'HIGH_RISK' | 'EMERGENCY';

export type DriverState = 'ALERT' | 'DROWSY' | 'DISTRACTED' | 'HIGH_RISK' | 'EMERGENCY';

export type DistractionState = 
  | 'ROAD_FACING' 
  | 'LOOKING_LEFT' 
  | 'LOOKING_RIGHT' 
  | 'LOOKING_DOWN' 
  | 'LOOKING_UP' 
  | 'FACE_NOT_VISIBLE';

export interface FacialLandmarks {
  leftEye: { x: number; y: number }[];
  rightEye: { x: number; y: number }[];
  mouth: { x: number; y: number }[];
  noseTip: { x: number; y: number };
  chin: { x: number; y: number };
  leftCheek: { x: number; y: number };
  rightCheek: { x: number; y: number };
  faceFound: boolean;
}

export interface VisionFeatures {
  ear: number; // Eye Aspect Ratio (e.g. 0.15 - 0.35)
  isEyeClosed: boolean;
  eyeClosedDurationMs: number;
  perclos: number; // 0 - 100 percentage
  blinkRate: number; // blinks per minute
  avgBlinkDurationMs: number;
  totalBlinks: number;
  mar: number; // Mouth Aspect Ratio (e.g. 0.2 - 0.85)
  isYawning: boolean;
  yawnDurationMs: number;
  totalYawns: number;
  yawnsPerMin: number;
  headPitch: number; // Looking Up / Down (degrees)
  headYaw: number;   // Looking Left / Right (degrees)
  headRoll: number;  // Head Tilt (degrees)
  distractionState: DistractionState;
  distractionDurationMs: number;
}

export interface ImuData {
  ax: number; // Accelerometer X (m/s^2 or g)
  ay: number; // Accelerometer Y
  az: number; // Accelerometer Z
  gx: number; // Gyroscope X (deg/s)
  gy: number; // Gyroscope Y
  gz: number; // Gyroscope Z
  accMagnitude: number; // sqrt(ax^2 + ay^2 + az^2)
  headTiltAngle: number;
  isNodding: boolean;
  isSuddenMovement: boolean;
  nodCount: number;
  filteredPitch: number;
  filteredRoll: number;
}

export interface RiskFactorWeights {
  eyeClosurePerclos: number; // default: 30%
  blinkBehavior: number;     // default: 15%
  yawning: number;           // default: 15%
  headPose: number;          // default: 15%
  distraction: number;       // default: 15%
  imuMovement: number;       // default: 10%
}

export interface NormalizedRiskFactors {
  eyeRisk: number;         // 0 - 100
  blinkRisk: number;       // 0 - 100
  yawnRisk: number;        // 0 - 100
  headPoseRisk: number;    // 0 - 100
  distractionRisk: number; // 0 - 100
  imuRisk: number;         // 0 - 100
}

export interface FactorContribution {
  name: string;
  key: keyof NormalizedRiskFactors;
  rawRisk: number; // 0 - 100
  weight: number;  // percentage (e.g. 30)
  weightedPoints: number; // rawRisk * (weight / 100)
  description: string;
  status: 'nominal' | 'elevated' | 'critical';
}

export interface ExplainabilityData {
  riskScore: number;
  primaryRiskReason: string;
  summarySentence: string;
  topContributors: {
    factor: string;
    points: number;
    detail: string;
  }[];
  temporalPersistenceSec: number;
  recommendation: string;
}

export interface SystemThresholds {
  earThreshold: number; // default: 0.22
  earClosureDurationSec: number; // default: 1.2
  marThreshold: number; // default: 0.58
  yawnMinDurationSec: number; // default: 1.8
  perclosWindowSec: number; // default: 30
  distractionDurationSec: number; // default: 2.0
  distractionYawThreshold: number; // default: 25 deg
  distractionPitchThreshold: number; // default: 20 deg
  imuNodThreshold: number; // default: 18 deg
  safeMaxScore: number; // 30
  warningMaxScore: number; // 60
  highRiskMaxScore: number; // 80
  alertCooldownSec: number; // default: 4.0
}

export interface DeviceStatus {
  esp32Connected: boolean;
  cameraActive: boolean;
  imuActive: boolean;
  bleConnected: boolean;
  batteryPct: number;
  rssi: number;
  lastPacketTimestamp: number;
  firmwareVersion: string;
  vibrationMotorOn: boolean;
  buzzerOn: boolean;
  mode: 'HARDWARE' | 'SIMULATION';
}

export interface AlertEvent {
  id: string;
  timestamp: Date;
  level: RiskLevel;
  riskScore: number;
  triggerReason: string;
  factors: {
    ear: number;
    perclos: number;
    mar: number;
    isYawning: boolean;
    headTilt: number;
    distraction: DistractionState;
    isNodding: boolean;
  };
  dispatchedToESP32: boolean;
  dismissed?: boolean;
}

export interface TelemetryPoint {
  timestamp: number;
  timeLabel: string;
  riskScore: number;
  ear: number;
  perclos: number;
  mar: number;
  speedKmh: number;
  level: RiskLevel;
}

export interface GpsLocation {
  latitude: number;
  longitude: number;
  altitudeMeters: number;
  speedKmh: number;
  headingDeg: number;
  roadName: string;
  city: string;
  nearestRestStop: {
    name: string;
    distanceKm: number;
    etaMin: number;
  };
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
}

export type ScenarioPreset = 
  | 'ALERT_NORMAL'
  | 'MICROSLEEP_DROWSY'
  | 'DISTRACTED_PHONE'
  | 'YAWN_FATIGUE'
  | 'SEVERE_HEAD_DROP'
  | 'ERRATIC_IMU';
