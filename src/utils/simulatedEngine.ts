import { VisionFeatures, ImuData, FacialLandmarks, ScenarioPreset, DistractionState } from '../types';

export class SimulationEngine {
  private scenario: ScenarioPreset = 'ALERT_NORMAL';
  private tick: number = 0;
  private blinkTimer: number = 0;
  private yawnTimer: number = 0;
  private eyeClosedDurationMs: number = 0;
  private yawnDurationMs: number = 0;
  private distractionDurationMs: number = 0;
  private totalBlinks: number = 24;
  private totalYawns: number = 0;
  private rollingEarBuffer: number[] = [];
  private readonly bufferMaxSize = 60; // 30-60 samples
  private isEyeClosedState: boolean = false;
  private isYawningState: boolean = false;
  private nodCount: number = 0;

  // Manual Override State
  public manualOverride: boolean = false;
  public manualEar: number = 0.29;
  public manualMar: number = 0.25;
  public manualPitch: number = 0;
  public manualYaw: number = 0;
  public manualRoll: number = 0;
  public manualImuNod: boolean = false;
  public manualDistraction: DistractionState = 'ROAD_FACING';

  constructor() {
    // Fill initial buffer with nominal EAR
    for (let i = 0; i < this.bufferMaxSize; i++) {
      this.rollingEarBuffer.push(0.3);
    }
  }

  public setScenario(scenario: ScenarioPreset) {
    this.scenario = scenario;
    this.tick = 0;
    this.eyeClosedDurationMs = 0;
    this.yawnDurationMs = 0;
    this.distractionDurationMs = 0;
  }

  public getScenario(): ScenarioPreset {
    return this.scenario;
  }

  /**
   * Generates next time-step simulation frame (called at ~10Hz or ~20Hz)
   */
  public generateNextFrame(deltaMs: number = 100): {
    vision: VisionFeatures;
    imu: ImuData;
    landmarks: FacialLandmarks;
  } {
    this.tick++;
    const t = this.tick * 0.1; // seconds

    let ear = 0.3;
    let mar = 0.25;
    let headPitch = 0;
    let headYaw = 0;
    let headRoll = 0;
    let distractionState: DistractionState = 'ROAD_FACING';
    let isNodding = false;
    let isSuddenMovement = false;
    let blinkRate = 18;
    let avgBlinkDurationMs = 220;

    if (this.manualOverride) {
      ear = this.manualEar;
      mar = this.manualMar;
      headPitch = this.manualPitch;
      headYaw = this.manualYaw;
      headRoll = this.manualRoll;
      distractionState = this.manualDistraction;
      isNodding = this.manualImuNod;
      blinkRate = 16;
      avgBlinkDurationMs = 240;
    } else {
      switch (this.scenario) {
        case 'ALERT_NORMAL': {
          // Slight natural breathing oscillations
          ear = 0.29 + Math.sin(t * 1.2) * 0.02;
          mar = 0.22 + Math.cos(t * 0.8) * 0.03;
          headPitch = Math.sin(t * 0.5) * 2;
          headYaw = Math.cos(t * 0.3) * 3;
          headRoll = Math.sin(t * 0.2) * 1.5;
          distractionState = 'ROAD_FACING';
          blinkRate = 16 + Math.round(Math.sin(t * 0.4) * 3);
          avgBlinkDurationMs = 210;

          // Occasional quick blink
          if (this.tick % 35 === 0) {
            ear = 0.08;
            this.totalBlinks++;
          }
          break;
        }

        case 'MICROSLEEP_DROWSY': {
          // Heavy drooping eyelids with prolonged closure cycles
          const cycle = (this.tick % 70) / 70;
          if (cycle > 0.45) {
            // Closed eyes microsleep phase
            ear = 0.12 + Math.random() * 0.03;
            headPitch = -18 - Math.sin(t * 1.5) * 6; // head slumping
            headRoll = 12 + Math.sin(t * 0.9) * 4;
            blinkRate = 7;
            avgBlinkDurationMs = 580;
          } else {
            // Heavy drowsy struggle
            ear = 0.19 + Math.random() * 0.02;
            headPitch = -8;
            headRoll = 6;
            blinkRate = 8;
            avgBlinkDurationMs = 450;
          }
          mar = 0.32;
          break;
        }

        case 'DISTRACTED_PHONE': {
          // Looking down or looking away
          const phase = this.tick % 80;
          if (phase > 25) {
            headPitch = -28 + Math.sin(t) * 3; // looking down at phone
            headYaw = -24 + Math.cos(t) * 4;  // slightly left
            distractionState = 'LOOKING_DOWN';
          } else {
            headPitch = 2;
            headYaw = 4;
            distractionState = 'ROAD_FACING';
          }
          ear = 0.28;
          mar = 0.24;
          blinkRate = 14;
          break;
        }

        case 'YAWN_FATIGUE': {
          // Repetitive deep yawn episodes
          const yawnPhase = this.tick % 65;
          if (yawnPhase > 20 && yawnPhase < 55) {
            mar = 0.68 + Math.sin((yawnPhase - 20) * 0.1) * 0.15;
            ear = 0.17; // Eyes squinting during yawn
            headPitch = 8; // tilting back during yawn
            headRoll = 4;
            if (yawnPhase === 21) this.totalYawns++;
          } else {
            mar = 0.26;
            ear = 0.22; // fatigued eyes after yawn
            headPitch = -4;
          }
          blinkRate = 26; // frequent fatigued fluttering
          avgBlinkDurationMs = 380;
          break;
        }

        case 'SEVERE_HEAD_DROP': {
          // Head drop nodding pattern + prolonged eye closure
          const dropCycle = this.tick % 50;
          if (dropCycle > 20 && dropCycle < 42) {
            ear = 0.09; // Eyes completely shut
            headPitch = -32 - (dropCycle - 20) * 0.6; // head dropping forward
            headRoll = 14;
            isNodding = true;
            if (dropCycle === 40) {
              isSuddenMovement = true; // sudden head snap back
              this.nodCount++;
            }
          } else if (dropCycle >= 42) {
            ear = 0.16;
            headPitch = 4; // recovery jerk
            isSuddenMovement = true;
          } else {
            ear = 0.18;
            headPitch = -10;
          }
          blinkRate = 6;
          avgBlinkDurationMs = 620;
          break;
        }

        case 'ERRATIC_IMU': {
          // Erratic motion / head swaying
          ear = 0.23;
          mar = 0.35;
          headPitch = Math.sin(t * 3) * 22;
          headYaw = Math.cos(t * 2.5) * 28;
          headRoll = Math.sin(t * 2) * 18;
          distractionState = Math.abs(headYaw) > 20 ? (headYaw > 0 ? 'LOOKING_RIGHT' : 'LOOKING_LEFT') : 'ROAD_FACING';
          isSuddenMovement = Math.abs(headPitch) > 18;
          isNodding = headPitch < -15;
          break;
        }
      }
    }

    // State Tracking: Eye Closure
    const isEyeClosed = ear < 0.21;
    if (isEyeClosed) {
      this.eyeClosedDurationMs += deltaMs;
    } else {
      if (this.isEyeClosedState && this.eyeClosedDurationMs > 80 && this.eyeClosedDurationMs < 600) {
        this.totalBlinks++;
      }
      this.eyeClosedDurationMs = 0;
    }
    this.isEyeClosedState = isEyeClosed;

    // State Tracking: Yawning
    const isYawning = mar > 0.55;
    if (isYawning) {
      this.yawnDurationMs += deltaMs;
    } else {
      if (this.isYawningState && this.yawnDurationMs > 1500) {
        this.totalYawns++;
      }
      this.yawnDurationMs = 0;
    }
    this.isYawningState = isYawning;

    // State Tracking: Distraction Duration
    if (distractionState !== 'ROAD_FACING') {
      this.distractionDurationMs += deltaMs;
    } else {
      this.distractionDurationMs = 0;
    }

    // Rolling PERCLOS buffer update
    this.rollingEarBuffer.push(ear);
    if (this.rollingEarBuffer.length > this.bufferMaxSize) {
      this.rollingEarBuffer.shift();
    }
    const closedFrames = this.rollingEarBuffer.filter((e) => e < 0.21).length;
    const perclos = Math.round((closedFrames / this.rollingEarBuffer.length) * 100);

    // IMU Sensor Calculations
    const baseAx = Math.sin((headRoll * Math.PI) / 180) * 1.0;
    const baseAy = Math.sin((-headPitch * Math.PI) / 180) * 1.0;
    const baseAz = Math.cos((headPitch * Math.PI) / 180) * Math.cos((headRoll * Math.PI) / 180) * 1.0;
    const noise = () => (Math.random() - 0.5) * 0.04;

    const ax = Number((baseAx + noise()).toFixed(3));
    const ay = Number((baseAy + noise()).toFixed(3));
    const az = Number((baseAz + noise()).toFixed(3));
    const accMagnitude = Number(Math.sqrt(ax * ax + ay * ay + az * az).toFixed(3));

    const gx = Number((headPitch * 1.4 + noise() * 10).toFixed(1));
    const gy = Number((headYaw * 1.4 + noise() * 10).toFixed(1));
    const gz = Number((headRoll * 1.4 + noise() * 10).toFixed(1));

    const headTiltAngle = Math.round(
      (Math.atan2(Math.sqrt(ax * ax + ay * ay), Math.abs(az)) * 180) / Math.PI
    );

    const vision: VisionFeatures = {
      ear: Number(ear.toFixed(3)),
      isEyeClosed,
      eyeClosedDurationMs: this.eyeClosedDurationMs,
      perclos,
      blinkRate,
      avgBlinkDurationMs,
      totalBlinks: this.totalBlinks,
      mar: Number(mar.toFixed(3)),
      isYawning,
      yawnDurationMs: this.yawnDurationMs,
      totalYawns: this.totalYawns,
      yawnsPerMin: Math.min(5, Math.round(this.totalYawns / 2)),
      headPitch: Number(headPitch.toFixed(1)),
      headYaw: Number(headYaw.toFixed(1)),
      headRoll: Number(headRoll.toFixed(1)),
      distractionState,
      distractionDurationMs: this.distractionDurationMs,
    };

    const imu: ImuData = {
      ax,
      ay,
      az,
      gx,
      gy,
      gz,
      accMagnitude,
      headTiltAngle,
      isNodding,
      isSuddenMovement,
      nodCount: this.nodCount,
      filteredPitch: Number(headPitch.toFixed(1)),
      filteredRoll: Number(headRoll.toFixed(1)),
    };

    // Synthetic Facial Landmarks for Canvas Rendering (scaled to 320x240)
    const cx = 160 + (headYaw / 60) * 40;
    const cy = 120 + (-headPitch / 50) * 35;
    const eyeOpenOffset = Math.max(1, ear * 25);
    const mouthOpenOffset = Math.max(2, mar * 30);

    const landmarks: FacialLandmarks = {
      faceFound: true,
      leftEye: [
        { x: cx - 45, y: cy - 25 },
        { x: cx - 35, y: cy - 25 - eyeOpenOffset },
        { x: cx - 25, y: cy - 25 - eyeOpenOffset },
        { x: cx - 15, y: cy - 25 },
        { x: cx - 25, y: cy - 25 + eyeOpenOffset },
        { x: cx - 35, y: cy - 25 + eyeOpenOffset },
      ],
      rightEye: [
        { x: cx + 15, y: cy - 25 },
        { x: cx + 25, y: cy - 25 - eyeOpenOffset },
        { x: cx + 35, y: cy - 25 - eyeOpenOffset },
        { x: cx + 45, y: cy - 25 },
        { x: cx + 35, y: cy - 25 + eyeOpenOffset },
        { x: cx + 25, y: cy - 25 + eyeOpenOffset },
      ],
      mouth: [
        { x: cx - 30, y: cy + 30 },
        { x: cx - 18, y: cy + 30 - mouthOpenOffset * 0.4 },
        { x: cx, y: cy + 30 - mouthOpenOffset * 0.5 },
        { x: cx + 18, y: cy + 30 - mouthOpenOffset * 0.4 },
        { x: cx + 30, y: cy + 30 },
        { x: cx + 18, y: cy + 30 + mouthOpenOffset * 0.6 },
        { x: cx, y: cy + 30 + mouthOpenOffset * 0.8 },
        { x: cx - 18, y: cy + 30 + mouthOpenOffset * 0.6 },
      ],
      noseTip: { x: cx, y: cy + 5 },
      chin: { x: cx, y: cy + 65 },
      leftCheek: { x: cx - 60, y: cy + 15 },
      rightCheek: { x: cx + 60, y: cy + 15 },
    };

    return { vision, imu, landmarks };
  }
}

export const simulationEngine = new SimulationEngine();
