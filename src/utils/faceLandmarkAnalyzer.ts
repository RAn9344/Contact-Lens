import { VisionFeatures, FacialLandmarks, DistractionState } from '../types';

/**
 * Real-time Video Canvas & Geometric Facial Feature Extractor
 * Computes EAR, MAR, Head Pose (solvePnP approximation), and Distraction states.
 */

// Landmark calculation helpers
export function calculateEuclideanDistance(p1: { x: number; y: number }, p2: { x: number; y: number }): number {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}

/**
 * Standard Soukupová and Čech formula for EAR:
 * EAR = (|p2 - p6| + |p3 - p5|) / (2 * |p1 - p4|)
 */
export function calculateEAR(eyePoints: { x: number; y: number }[]): number {
  if (eyePoints.length < 6) return 0.3;
  const p1 = eyePoints[0];
  const p2 = eyePoints[1];
  const p3 = eyePoints[2];
  const p4 = eyePoints[3];
  const p5 = eyePoints[4];
  const p6 = eyePoints[5];

  const vertical1 = calculateEuclideanDistance(p2, p6);
  const vertical2 = calculateEuclideanDistance(p3, p5);
  const horizontal = calculateEuclideanDistance(p1, p4);

  if (horizontal === 0) return 0.3;
  return (vertical1 + vertical2) / (2.0 * horizontal);
}

/**
 * Standard MAR (Mouth Aspect Ratio):
 * MAR = (|m2 - m8| + |m3 - m7| + |m4 - m6|) / (2 * |m1 - m5|)
 */
export function calculateMAR(mouthPoints: { x: number; y: number }[]): number {
  if (mouthPoints.length < 8) return 0.25;
  const m1 = mouthPoints[0]; // left corner
  const m2 = mouthPoints[1]; // top lip left
  const m3 = mouthPoints[2]; // top lip center
  const m4 = mouthPoints[3]; // top lip right
  const m5 = mouthPoints[4]; // right corner
  const m6 = mouthPoints[5]; // bottom lip right
  const m7 = mouthPoints[6]; // bottom lip center
  const m8 = mouthPoints[7]; // bottom lip left

  const v1 = calculateEuclideanDistance(m2, m8);
  const v2 = calculateEuclideanDistance(m3, m7);
  const v3 = calculateEuclideanDistance(m4, m6);
  const horizontal = calculateEuclideanDistance(m1, m5);

  if (horizontal === 0) return 0.25;
  return (v1 + v2 + v3) / (2.0 * horizontal);
}

/**
 * Solves 3D Head Pose (Pitch, Yaw, Roll) using 2D Facial Feature projection
 * Nose tip, Chin, Left/Right Eye corners, and Left/Right Mouth corners
 */
export function estimateHeadPose(
  noseTip: { x: number; y: number },
  chin: { x: number; y: number },
  leftEye: { x: number; y: number },
  rightEye: { x: number; y: number },
  leftMouth: { x: number; y: number },
  rightMouth: { x: number; y: number },
  width: number,
  height: number
): { pitch: number; yaw: number; roll: number } {
  // Center of eyes
  const eyeCenterX = (leftEye.x + rightEye.x) / 2;
  const eyeCenterY = (leftEye.y + rightEye.y) / 2;

  // Yaw (horizontal asymmetry: nose offset relative to eye center)
  const eyeDistance = Math.max(1, calculateEuclideanDistance(leftEye, rightEye));
  const noseEyeOffsetX = noseTip.x - eyeCenterX;
  const yaw = (noseEyeOffsetX / eyeDistance) * 70; // mapped to -60 to +60 deg

  // Pitch (vertical asymmetry: nose position between eyes and chin)
  const eyeChinDistance = Math.max(1, chin.y - eyeCenterY);
  const noseRelativeY = (noseTip.y - eyeCenterY) / eyeChinDistance;
  // Normal nose is roughly at 0.55 of eye-chin distance
  const pitch = (noseRelativeY - 0.52) * 90; // mapped to degrees

  // Roll (tilt angle of line connecting eyes)
  const deltaX = rightEye.x - leftEye.x;
  const deltaY = rightEye.y - leftEye.y;
  const roll = (Math.atan2(deltaY, deltaX) * 180) / Math.PI;

  return {
    pitch: Math.max(-50, Math.min(50, pitch)),
    yaw: Math.max(-60, Math.min(60, yaw)),
    roll: Math.max(-45, Math.min(45, roll)),
  };
}

/**
 * Classifies Driver Distraction based on Head Pose and Duration
 */
export function classifyDistraction(
  pitch: number,
  yaw: number,
  roll: number,
  yawThreshold: number = 22,
  pitchThreshold: number = 18
): DistractionState {
  if (yaw > yawThreshold) {
    return 'LOOKING_RIGHT';
  } else if (yaw < -yawThreshold) {
    return 'LOOKING_LEFT';
  } else if (pitch < -pitchThreshold) {
    return 'LOOKING_DOWN'; // Looking at phone/lap
  } else if (pitch > pitchThreshold) {
    return 'LOOKING_UP';
  }
  return 'ROAD_FACING';
}

/**
 * Draws Face Mesh Bounding Boxes & Facial Landmarks onto the Overlay Canvas
 */
export function drawFacialLandmarks(
  ctx: CanvasRenderingContext2D,
  landmarks: FacialLandmarks,
  vision: VisionFeatures,
  width: number,
  height: number
) {
  ctx.clearRect(0, 0, width, height);

  if (!landmarks.faceFound) {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.8)';
    ctx.font = '12px JetBrains Mono';
    ctx.fillText('NO FACE DETECTED', 16, 28);
    return;
  }

  // Draw HUD reticle around face
  const allPoints = [
    ...landmarks.leftEye,
    ...landmarks.rightEye,
    ...landmarks.mouth,
    landmarks.noseTip,
    landmarks.chin,
  ];

  let minX = width;
  let maxX = 0;
  let minY = height;
  let maxY = 0;

  allPoints.forEach((p) => {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  });

  const padX = (maxX - minX) * 0.25;
  const padY = (maxY - minY) * 0.3;
  const boxX = Math.max(4, minX - padX);
  const boxY = Math.max(4, minY - padY);
  const boxW = Math.min(width - boxX - 4, maxX - minX + padX * 2);
  const boxH = Math.min(height - boxY - 4, maxY - minY + padY * 2);

  // HUD Corners
  const cornerLen = 14;
  ctx.strokeStyle = vision.isEyeClosed ? '#ef4444' : vision.isYawning ? '#f97316' : '#06b6d4';
  ctx.lineWidth = 2;

  // Top Left
  ctx.beginPath();
  ctx.moveTo(boxX, boxY + cornerLen);
  ctx.lineTo(boxX, boxY);
  ctx.lineTo(boxX + cornerLen, boxY);
  ctx.stroke();

  // Top Right
  ctx.beginPath();
  ctx.moveTo(boxX + boxW - cornerLen, boxY);
  ctx.lineTo(boxX + boxW, boxY);
  ctx.lineTo(boxX + boxW, boxY + cornerLen);
  ctx.stroke();

  // Bottom Left
  ctx.beginPath();
  ctx.moveTo(boxX, boxY + boxH - cornerLen);
  ctx.lineTo(boxX, boxY + boxH);
  ctx.lineTo(boxX + cornerLen, boxY + boxH);
  ctx.stroke();

  // Bottom Right
  ctx.beginPath();
  ctx.moveTo(boxX + boxW - cornerLen, boxY + boxH);
  ctx.lineTo(boxX + boxW, boxY + boxH);
  ctx.lineTo(boxX + boxW, boxY + boxH - cornerLen);
  ctx.stroke();

  // Draw Left Eye Landmark Poly
  ctx.fillStyle = vision.isEyeClosed ? 'rgba(239, 68, 68, 0.4)' : 'rgba(6, 182, 212, 0.3)';
  ctx.strokeStyle = vision.isEyeClosed ? '#ef4444' : '#06b6d4';
  ctx.lineWidth = 1.5;

  ctx.beginPath();
  landmarks.leftEye.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Draw Right Eye Landmark Poly
  ctx.beginPath();
  landmarks.rightEye.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Draw Mouth Landmark Poly
  ctx.fillStyle = vision.isYawning ? 'rgba(249, 115, 22, 0.5)' : 'rgba(168, 85, 247, 0.25)';
  ctx.strokeStyle = vision.isYawning ? '#f97316' : '#a855f7';
  ctx.beginPath();
  landmarks.mouth.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Draw Landmark Points (dots)
  allPoints.forEach((p) => {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Nose projection vector (Head Pose 3D orientation axis)
  const noseX = landmarks.noseTip.x;
  const noseY = landmarks.noseTip.y;
  const projX = noseX + (vision.headYaw / 60) * 45;
  const projY = noseY + (-vision.headPitch / 50) * 45;

  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(noseX, noseY);
  ctx.lineTo(projX, projY);
  ctx.stroke();

  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(projX, projY, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Live HUD Data Overlay on Canvas
  ctx.font = '10px JetBrains Mono';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(`EAR: ${vision.ear.toFixed(2)} [${vision.isEyeClosed ? 'CLOSED' : 'OPEN'}]`, boxX, Math.max(16, boxY - 14));
  ctx.fillText(`MAR: ${vision.mar.toFixed(2)} [${vision.isYawning ? 'YAWN' : 'OK'}]`, boxX, Math.max(28, boxY - 2));
}
