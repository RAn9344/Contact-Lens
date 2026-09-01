import {
  VisionFeatures,
  ImuData,
  RiskFactorWeights,
  NormalizedRiskFactors,
  FactorContribution,
  ExplainabilityData,
  RiskLevel,
  DriverState,
  SystemThresholds
} from '../types';

export const DEFAULT_WEIGHTS: RiskFactorWeights = {
  eyeClosurePerclos: 30,
  blinkBehavior: 15,
  yawning: 15,
  headPose: 15,
  distraction: 15,
  imuMovement: 10,
};

export const DEFAULT_THRESHOLDS: SystemThresholds = {
  earThreshold: 0.21,
  earClosureDurationSec: 1.2,
  marThreshold: 0.58,
  yawnMinDurationSec: 1.8,
  perclosWindowSec: 30,
  distractionDurationSec: 2.0,
  distractionYawThreshold: 25,
  distractionPitchThreshold: 20,
  imuNodThreshold: 18,
  safeMaxScore: 30,
  warningMaxScore: 60,
  highRiskMaxScore: 80,
  alertCooldownSec: 4.0,
};

/**
 * Normalizes Eye Closure and PERCLOS into a 0 - 100 Risk scale.
 */
export function calculateEyeRisk(
  vision: VisionFeatures,
  thresholds: SystemThresholds
): number {
  let risk = 0;

  // 1. PERCLOS contribution (0 - 50 pts)
  // Normal PERCLOS: < 15% is safe. 15-40% is drowsy. > 40% is severe.
  if (vision.perclos > 12) {
    risk += Math.min(50, ((vision.perclos - 12) / 38) * 50);
  }

  // 2. Active Eye Closure Duration (0 - 50 pts)
  if (vision.isEyeClosed) {
    const durationSec = vision.eyeClosedDurationMs / 1000;
    if (durationSec > 0.3) {
      const closureRisk = Math.min(50, (durationSec / thresholds.earClosureDurationSec) * 50);
      risk += closureRisk;
    }
  } else {
    // EAR proximity to threshold (if eyes are droopy but not fully closed)
    if (vision.ear < thresholds.earThreshold + 0.05) {
      const droopFactor = 1 - Math.max(0, (vision.ear - thresholds.earThreshold) / 0.05);
      risk += droopFactor * 15;
    }
  }

  return Math.min(100, Math.max(0, Math.round(risk)));
}

/**
 * Normalizes Blink Behavior into a 0 - 100 Risk scale.
 * Normal: 12 - 24 bpm. Hypo-blink (drowsy stare) < 8 bpm. Hyper-blink/flutter > 35 bpm.
 * Prolonged blink duration > 400ms is a strong fatigue marker.
 */
export function calculateBlinkRisk(vision: VisionFeatures): number {
  let risk = 0;

  // Rate anomaly
  if (vision.blinkRate < 10) {
    // Staring / microsleep onset
    risk += Math.min(40, ((10 - vision.blinkRate) / 10) * 40);
  } else if (vision.blinkRate > 32) {
    // Fatigue fight / rapid fluttering
    risk += Math.min(35, ((vision.blinkRate - 32) / 25) * 35);
  }

  // Blink Duration (Normal is 150-300ms)
  if (vision.avgBlinkDurationMs > 350) {
    const durationExcess = (vision.avgBlinkDurationMs - 350) / 400; // >750ms is critical
    risk += Math.min(60, durationExcess * 60);
  }

  return Math.min(100, Math.max(0, Math.round(risk)));
}

/**
 * Normalizes Yawning into a 0 - 100 Risk scale.
 * Based on MAR, active yawn duration, and frequency.
 */
export function calculateYawnRisk(
  vision: VisionFeatures,
  thresholds: SystemThresholds
): number {
  let risk = 0;

  // Active yawn in progress
  if (vision.isYawning) {
    const durationSec = vision.yawnDurationMs / 1000;
    if (durationSec >= thresholds.yawnMinDurationSec) {
      risk += 60 + Math.min(30, (durationSec - thresholds.yawnMinDurationSec) * 15);
    } else {
      risk += (durationSec / thresholds.yawnMinDurationSec) * 40;
    }
  } else if (vision.mar > thresholds.marThreshold - 0.1) {
    // Mouth open but not yet yawn duration
    risk += 15;
  }

  // Yawn frequency over last minute
  if (vision.yawnsPerMin >= 2) {
    risk += Math.min(40, (vision.yawnsPerMin - 1) * 20);
  }

  return Math.min(100, Math.max(0, Math.round(risk)));
}

/**
 * Normalizes Head Pose (Pitch, Yaw, Roll) into 0 - 100 Risk.
 * Pitch Down (nodding off), Pitch Up (sleeping), Roll (head tilt on shoulder).
 */
export function calculateHeadPoseRisk(
  vision: VisionFeatures,
  thresholds: SystemThresholds
): number {
  let risk = 0;

  const absPitch = Math.abs(vision.headPitch);
  const absYaw = Math.abs(vision.headYaw);
  const absRoll = Math.abs(vision.headRoll);

  // Pitch Downward (Head dropping)
  if (vision.headPitch < -12) {
    const pitchExcess = (-vision.headPitch - 12) / (thresholds.distractionPitchThreshold);
    risk += Math.min(60, pitchExcess * 60);
  } else if (vision.headPitch > 18) {
    // Slumping back
    risk += Math.min(40, (vision.headPitch - 18) * 2);
  }

  // Head Roll (Tilt)
  if (absRoll > 15) {
    risk += Math.min(30, ((absRoll - 15) / 25) * 30);
  }

  // Yaw offset
  if (absYaw > 20) {
    risk += Math.min(30, ((absYaw - 20) / 30) * 30);
  }

  return Math.min(100, Math.max(0, Math.round(risk)));
}

/**
 * Normalizes Driver Distraction State into 0 - 100 Risk.
 */
export function calculateDistractionRisk(
  vision: VisionFeatures,
  thresholds: SystemThresholds
): number {
  if (vision.distractionState === 'ROAD_FACING') {
    return 0;
  }

  const durationSec = vision.distractionDurationMs / 1000;
  if (durationSec < 0.8) {
    // Brief glance is normal mirror checking
    return Math.round((durationSec / 0.8) * 15);
  }

  const excess = (durationSec - 0.8) / (thresholds.distractionDurationSec - 0.8);
  let baseRisk = Math.min(85, 20 + excess * 65);

  if (vision.distractionState === 'LOOKING_DOWN') {
    // Texting / Phone use risk multiplier
    baseRisk = Math.min(100, baseRisk * 1.25);
  } else if (vision.distractionState === 'FACE_NOT_VISIBLE') {
    baseRisk = Math.min(100, baseRisk * 1.3);
  }

  return Math.min(100, Math.max(0, Math.round(baseRisk)));
}

/**
 * Normalizes MPU6050 IMU Data into 0 - 100 Risk.
 * Looks for sudden head drops, nodding oscillations, and excessive tilt.
 */
export function calculateImuRisk(
  imu: ImuData,
  thresholds: SystemThresholds
): number {
  let risk = 0;

  // Head nodding pattern (Microsleep signature)
  if (imu.isNodding) {
    risk += 70;
  }
  if (imu.nodCount > 0) {
    risk += Math.min(30, imu.nodCount * 15);
  }

  // Head tilt from IMU accelerometer gravity vector
  if (imu.headTiltAngle > thresholds.imuNodThreshold) {
    const tiltRisk = ((imu.headTiltAngle - thresholds.imuNodThreshold) / 25) * 40;
    risk += Math.min(40, tiltRisk);
  }

  // Jerk / Sudden movement (head snap after nodding off)
  if (imu.isSuddenMovement) {
    risk += 35;
  }

  return Math.min(100, Math.max(0, Math.round(risk)));
}

/**
 * Evaluates All Normalized Risk Factors and calculates the Weighted Score
 */
export function evaluateRiskEngine(
  vision: VisionFeatures | null,
  imu: ImuData | null,
  weights: RiskFactorWeights = DEFAULT_WEIGHTS,
  thresholds: SystemThresholds = DEFAULT_THRESHOLDS
): {
  normalizedFactors: NormalizedRiskFactors;
  contributions: FactorContribution[];
  rawCombinedScore: number | null;
  riskLevel: RiskLevel;
  driverState: DriverState;
  explainability: ExplainabilityData;
} {
  // If no face is detected or camera is off
  if (!vision) {
    const emptyNormalized: NormalizedRiskFactors = {
      eyeRisk: 0,
      blinkRisk: 0,
      yawnRisk: 0,
      headPoseRisk: 0,
      distractionRisk: 0,
      imuRisk: 0,
    };

    return {
      normalizedFactors: emptyNormalized,
      contributions: [],
      rawCombinedScore: null,
      riskLevel: 'SAFE',
      driverState: 'ALERT',
      explainability: {
        riskScore: 0,
        primaryRiskReason: 'Waiting for Driver Face',
        summarySentence: 'No face detected in camera frame. Start camera or align face with lens.',
        topContributors: [],
        temporalPersistenceSec: 0,
        recommendation: 'Ensure camera is running and positioned facing driver.',
      },
    };
  }

  const eyeRisk = calculateEyeRisk(vision, thresholds);
  const blinkRisk = calculateBlinkRisk(vision);
  const yawnRisk = calculateYawnRisk(vision, thresholds);
  const headPoseRisk = calculateHeadPoseRisk(vision, thresholds);
  const distractionRisk = calculateDistractionRisk(vision, thresholds);
  const imuRisk = imu ? calculateImuRisk(imu, thresholds) : 0;

  const normalizedFactors: NormalizedRiskFactors = {
    eyeRisk,
    blinkRisk,
    yawnRisk,
    headPoseRisk,
    distractionRisk,
    imuRisk,
  };

  // If IMU is not connected, re-normalize weights among active vision factors
  const activeImuWeight = imu ? weights.imuMovement : 0;
  const totalWeight =
    weights.eyeClosurePerclos +
    weights.blinkBehavior +
    weights.yawning +
    weights.headPose +
    weights.distraction +
    activeImuWeight || 100;

  const contributions: FactorContribution[] = [
    {
      name: 'Eye Closure / PERCLOS',
      key: 'eyeRisk',
      rawRisk: eyeRisk,
      weight: weights.eyeClosurePerclos,
      weightedPoints: Math.round((eyeRisk * weights.eyeClosurePerclos) / totalWeight * 10) / 10,
      description: `EAR: ${vision.ear.toFixed(2)}, PERCLOS: ${vision.perclos.toFixed(1)}%${vision.isEyeClosed ? ` (${(vision.eyeClosedDurationMs / 1000).toFixed(1)}s closed)` : ''}`,
      status: eyeRisk > 60 ? 'critical' : eyeRisk > 30 ? 'elevated' : 'nominal',
    },
    {
      name: 'Blink Behavior',
      key: 'blinkRisk',
      rawRisk: blinkRisk,
      weight: weights.blinkBehavior,
      weightedPoints: Math.round((blinkRisk * weights.blinkBehavior) / totalWeight * 10) / 10,
      description: `${vision.blinkRate} bpm (Rolling 60s), avg duration ${vision.avgBlinkDurationMs}ms`,
      status: blinkRisk > 60 ? 'critical' : blinkRisk > 30 ? 'elevated' : 'nominal',
    },
    {
      name: 'Yawning Detection',
      key: 'yawnRisk',
      rawRisk: yawnRisk,
      weight: weights.yawning,
      weightedPoints: Math.round((yawnRisk * weights.yawning) / totalWeight * 10) / 10,
      description: `MAR: ${vision.mar.toFixed(2)}${vision.isYawning ? ` (Active: ${(vision.yawnDurationMs / 1000).toFixed(1)}s)` : ''}, ${vision.totalYawns} total yawns`,
      status: yawnRisk > 60 ? 'critical' : yawnRisk > 30 ? 'elevated' : 'nominal',
    },
    {
      name: 'Head Pose Estimation',
      key: 'headPoseRisk',
      rawRisk: headPoseRisk,
      weight: weights.headPose,
      weightedPoints: Math.round((headPoseRisk * weights.headPose) / totalWeight * 10) / 10,
      description: `Pitch: ${vision.headPitch.toFixed(0)}°, Yaw: ${vision.headYaw.toFixed(0)}°, Roll: ${vision.headRoll.toFixed(0)}°`,
      status: headPoseRisk > 60 ? 'critical' : headPoseRisk > 30 ? 'elevated' : 'nominal',
    },
    {
      name: 'Distraction Detection',
      key: 'distractionRisk',
      rawRisk: distractionRisk,
      weight: weights.distraction,
      weightedPoints: Math.round((distractionRisk * weights.distraction) / totalWeight * 10) / 10,
      description: `${vision.distractionState.replace('_', ' ')} (${(vision.distractionDurationMs / 1000).toFixed(1)}s)`,
      status: distractionRisk > 60 ? 'critical' : distractionRisk > 30 ? 'elevated' : 'nominal',
    },
    {
      name: 'IMU Head Kinematics',
      key: 'imuRisk',
      rawRisk: imuRisk,
      weight: activeImuWeight,
      weightedPoints: imu ? Math.round((imuRisk * activeImuWeight) / totalWeight * 10) / 10 : 0,
      description: imu 
        ? `Tilt: ${imu.headTiltAngle.toFixed(0)}°, Nodding: ${imu.isNodding ? 'ACTIVE' : 'None'}, |A|: ${imu.accMagnitude.toFixed(2)}g`
        : 'ESP32 Hardware Disconnected (Optical Only)',
      status: !imu ? 'nominal' : imuRisk > 60 ? 'critical' : imuRisk > 30 ? 'elevated' : 'nominal',
    },
  ];

  const rawCombinedScore = Math.min(
    100,
    Math.round(contributions.reduce((sum, item) => sum + item.weightedPoints, 0))
  );

  // Determine Risk Level
  let riskLevel: RiskLevel = 'SAFE';
  if (rawCombinedScore > thresholds.highRiskMaxScore) {
    riskLevel = 'EMERGENCY';
  } else if (rawCombinedScore > thresholds.warningMaxScore) {
    riskLevel = 'HIGH_RISK';
  } else if (rawCombinedScore > thresholds.safeMaxScore) {
    riskLevel = 'WARNING';
  }

  // Determine Driver State
  let driverState: DriverState = 'ALERT';
  if (riskLevel === 'EMERGENCY') {
    driverState = 'EMERGENCY';
  } else if (riskLevel === 'HIGH_RISK') {
    driverState = 'HIGH_RISK';
  } else if (distractionRisk > 50) {
    driverState = 'DISTRACTED';
  } else if (eyeRisk > 40 || yawnRisk > 40 || (imu && imuRisk > 40)) {
    driverState = 'DROWSY';
  }

  // Generate Explainability Insights
  const sortedContributions = [...contributions].sort((a, b) => b.weightedPoints - a.weightedPoints);
  const activeReasons: string[] = [];

  if (eyeRisk >= 30) {
    if (vision.isEyeClosed && vision.eyeClosedDurationMs > 600) {
      activeReasons.push(`real eye closure duration ${(vision.eyeClosedDurationMs / 1000).toFixed(1)}s (EAR ${vision.ear.toFixed(2)})`);
    } else if (vision.perclos > 15) {
      activeReasons.push(`rolling PERCLOS index elevated at ${vision.perclos.toFixed(1)}%`);
    } else {
      activeReasons.push(`eye aperture droop (EAR ${vision.ear.toFixed(2)})`);
    }
  }

  if (yawnRisk >= 30) {
    if (vision.isYawning) {
      activeReasons.push(`active deep yawn in progress (${(vision.yawnDurationMs / 1000).toFixed(1)}s, MAR ${vision.mar.toFixed(2)})`);
    } else {
      activeReasons.push(`frequent yawning rate (${vision.totalYawns} recorded)`);
    }
  }

  if (imu && imuRisk >= 30) {
    if (imu.isNodding) {
      activeReasons.push(`kinematic micro-sleep head drop detected by MPU6050`);
    } else if (imu.headTiltAngle > 20) {
      activeReasons.push(`excessive head tilt (${imu.headTiltAngle.toFixed(0)}°)`);
    }
  }

  if (headPoseRisk >= 30) {
    activeReasons.push(`head pose orientation (Pitch ${vision.headPitch.toFixed(0)}°, Yaw ${vision.headYaw.toFixed(0)}°, Roll ${vision.headRoll.toFixed(0)}°)`);
  }

  if (distractionRisk >= 30) {
    activeReasons.push(`gaze off-road direction: ${vision.distractionState.replace('_', ' ').toLowerCase()} for ${(vision.distractionDurationMs / 1000).toFixed(1)}s`);
  }

  if (blinkRisk >= 30) {
    if (vision.blinkRate < 8) {
      activeReasons.push(`abnormally slow blink rate (${vision.blinkRate} bpm - fatigue stare)`);
    } else {
      activeReasons.push(`rapid blink fluttering (${vision.blinkRate} bpm, avg ${vision.avgBlinkDurationMs}ms)`);
    }
  }

  let summarySentence = 'Driver biometric indicators are within safe nominal operational thresholds.';
  if (activeReasons.length > 0) {
    const reasonsStr = activeReasons.join(', ');
    summarySentence = `${riskLevel === 'EMERGENCY' ? 'Emergency fatigue state' : riskLevel === 'HIGH_RISK' ? 'High risk detected' : 'Warning fatigue indicator'}: ${reasonsStr}.`;
  }

  let recommendation = 'Maintain current alertness and scan the roadway continuously.';
  if (riskLevel === 'EMERGENCY') {
    recommendation = 'CRITICAL: Driver is unresponsive or experiencing microsleep. Sounding buzzer and dispatching emergency signal.';
  } else if (riskLevel === 'HIGH_RISK') {
    recommendation = 'Mandatory rest break advised. Smart glasses haptic motor active.';
  } else if (riskLevel === 'WARNING') {
    recommendation = 'Early fatigue detected. Maintain focus or plan a rest stop.';
  }

  const topContributors = sortedContributions
    .filter((c) => c.weightedPoints > 0.5)
    .slice(0, 4)
    .map((c) => ({
      factor: c.name,
      points: Math.round(c.weightedPoints),
      detail: c.description,
    }));

  const explainability: ExplainabilityData = {
    riskScore: rawCombinedScore,
    primaryRiskReason: sortedContributions[0]?.name || 'Nominal Driving',
    summarySentence,
    topContributors,
    temporalPersistenceSec: Math.round(Math.max(vision.eyeClosedDurationMs, vision.distractionDurationMs, vision.yawnDurationMs) / 100) / 10,
    recommendation,
  };

  return {
    normalizedFactors,
    contributions,
    rawCombinedScore,
    riskLevel,
    driverState,
    explainability,
  };
}
