import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision';
import { VisionFeatures, FacialLandmarks, DistractionState } from '../types';

export interface RealTrackerCallbacks {
  onFrame: (data: {
    vision: VisionFeatures | null;
    landmarks: FacialLandmarks | null;
    faceFound: boolean;
    fps: number;
  }) => void;
  onStatusChange: (status: TrackerStatus, errorMsg?: string) => void;
}

export type TrackerStatus =
  | 'OFF'
  | 'LOADING_MODEL'
  | 'REQUESTING_CAMERA'
  | 'RUNNING'
  | 'PERMISSION_DENIED'
  | 'ERROR';

// MediaPipe 468 Facial Landmark Indices for EAR, MAR & 3D Pose
const LEFT_EYE_INDICES = [33, 160, 158, 133, 153, 144];
const RIGHT_EYE_INDICES = [362, 385, 387, 263, 373, 380];

const MOUTH_LEFT_CORNER = 61;
const MOUTH_RIGHT_CORNER = 291;
const MOUTH_UPPER_POINTS = [39, 0, 269];
const MOUTH_LOWER_POINTS = [181, 17, 405];

const NOSE_TIP_INDEX = 1;
const CHIN_INDEX = 152;
const FOREHEAD_INDEX = 10;
const LEFT_CHEEK_INDEX = 234;
const RIGHT_CHEEK_INDEX = 454;

function distance2D(p1: { x: number; y: number }, p2: { x: number; y: number }): number {
  return Math.hypot(p1.x - p2.x, p1.y - p2.y);
}

function calculateEARFromPoints(points: { x: number; y: number }[]): number {
  if (points.length < 6) return 0.3;
  const p1 = points[0]; // outer corner
  const p2 = points[1]; // top 1
  const p3 = points[2]; // top 2
  const p4 = points[3]; // inner corner
  const p5 = points[4]; // bottom 2
  const p6 = points[5]; // bottom 1

  const v1 = distance2D(p2, p6);
  const v2 = distance2D(p3, p5);
  const h = distance2D(p1, p4);

  if (h === 0) return 0.3;
  return (v1 + v2) / (2.0 * h);
}

function calculateMARFromLandmarks(landmarks: { x: number; y: number }[]): number {
  const left = landmarks[MOUTH_LEFT_CORNER];
  const right = landmarks[MOUTH_RIGHT_CORNER];
  if (!left || !right) return 0.2;

  const h = distance2D(left, right);
  if (h === 0) return 0.2;

  let totalV = 0;
  for (let i = 0; i < 3; i++) {
    const up = landmarks[MOUTH_UPPER_POINTS[i]];
    const low = landmarks[MOUTH_LOWER_POINTS[i]];
    if (up && low) {
      totalV += distance2D(up, low);
    }
  }

  return totalV / (2.0 * h);
}

class RealFaceTrackerEngine {
  private faceLandmarker: FaceLandmarker | null = null;
  private isModelLoading = false;
  private videoStream: MediaStream | null = null;
  private videoElement: HTMLVideoElement | null = null;
  private animFrameId: number | null = null;
  private status: TrackerStatus = 'OFF';
  private callbacks: RealTrackerCallbacks | null = null;

  // Real-time tracking memory & metrics
  private lastVideoTime = -1;
  private lastProcessTimestamp = 0;
  private frameCount = 0;
  private fpsCalculationStart = 0;
  private currentFps = 0;

  // Blink State Machine
  private isEyeClosedState = false;
  private eyeClosedStartTimestamp = 0;
  private currentEyeClosedDurationMs = 0;
  private blinkTimestamps: number[] = []; // Timestamps of completed blinks
  private blinkDurations: number[] = [];
  private totalBlinksCount = 0;

  // PERCLOS Rolling Buffer (30s window)
  private perclosWindowMs = 30000;
  private eyeClosureHistory: { timestamp: number; isClosed: boolean; duration: number }[] = [];

  // Yawning State Machine
  private isYawningState = false;
  private yawnStartTimestamp = 0;
  private currentYawnDurationMs = 0;
  private yawnTimestamps: number[] = [];
  private totalYawnsCount = 0;

  // Distraction State
  private distractionState: DistractionState = 'ROAD_FACING';
  private distractionStartTimestamp = 0;
  private currentDistractionDurationMs = 0;

  public async initModel(): Promise<boolean> {
    if (this.faceLandmarker) return true;
    if (this.isModelLoading) return false;

    this.isModelLoading = true;
    this.setStatus('LOADING_MODEL');

    try {
      const filesetResolver = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
      );

      this.faceLandmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
          delegate: 'GPU',
        },
        outputFaceBlendshapes: true,
        runningMode: 'VIDEO',
        numFaces: 1,
      });

      this.isModelLoading = false;
      return true;
    } catch (err) {
      console.warn('GPU delegate failed or initial tasks-vision error, trying CPU fallback:', err);
      try {
        const filesetResolver = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
        );
        this.faceLandmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
            delegate: 'CPU',
          },
          outputFaceBlendshapes: true,
          runningMode: 'VIDEO',
          numFaces: 1,
        });
        this.isModelLoading = false;
        return true;
      } catch (cpuErr: any) {
        console.error('Failed to initialize MediaPipe Face Landmarker:', cpuErr);
        this.isModelLoading = false;
        this.setStatus('ERROR', cpuErr?.message || 'Failed to load face detection model');
        return false;
      }
    }
  }

  public async start(videoEl: HTMLVideoElement, callbacks: RealTrackerCallbacks): Promise<void> {
    this.callbacks = callbacks;
    this.videoElement = videoEl;

    // 1. Initialize Face Landmarker if not yet ready
    if (!this.faceLandmarker) {
      const ready = await this.initModel();
      if (!ready) return;
    }

    // 2. Request Camera Stream
    this.setStatus('REQUESTING_CAMERA');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
        },
        audio: false,
      });

      this.videoStream = stream;
      videoEl.srcObject = stream;
      await videoEl.play();

      this.setStatus('RUNNING');
      this.lastVideoTime = -1;
      this.frameCount = 0;
      this.fpsCalculationStart = performance.now();

      // Start processing loop
      this.processLoop();
    } catch (err: any) {
      console.error('Camera access error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        this.setStatus('PERMISSION_DENIED', 'Camera permission was denied by user/browser.');
      } else {
        this.setStatus('ERROR', err?.message || 'Could not access webcam device.');
      }
    }
  }

  public stop(): void {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    if (this.videoStream) {
      this.videoStream.getTracks().forEach((t) => t.stop());
      this.videoStream = null;
    }

    if (this.videoElement) {
      this.videoElement.srcObject = null;
    }

    this.setStatus('OFF');
    if (this.callbacks) {
      this.callbacks.onFrame({
        vision: null,
        landmarks: null,
        faceFound: false,
        fps: 0,
      });
    }
  }

  public getStatus(): TrackerStatus {
    return this.status;
  }

  public isRunning(): boolean {
    return this.status === 'RUNNING';
  }

  private setStatus(status: TrackerStatus, errorMsg?: string) {
    this.status = status;
    this.callbacks?.onStatusChange(status, errorMsg);
  }

  private processLoop = () => {
    if (this.status !== 'RUNNING' || !this.videoElement) return;

    const video = this.videoElement;

    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      const now = performance.now();

      // Calculate actual processing FPS
      this.frameCount++;
      if (now - this.fpsCalculationStart >= 1000) {
        this.currentFps = Math.round((this.frameCount * 1000) / (now - this.fpsCalculationStart));
        this.frameCount = 0;
        this.fpsCalculationStart = now;
      }

      if (video.currentTime !== this.lastVideoTime && this.faceLandmarker) {
        this.lastVideoTime = video.currentTime;
        const startTimeMs = performance.now();

        try {
          const results = this.faceLandmarker.detectForVideo(video, startTimeMs);

          if (results && results.faceLandmarks && results.faceLandmarks.length > 0) {
            const rawLandmarks = results.faceLandmarks[0];
            const videoWidth = video.videoWidth || 640;
            const videoHeight = video.videoHeight || 480;

            // Map normalized points (0-1) to pixel dimensions
            const pixelPoints = rawLandmarks.map((p) => ({
              x: p.x * videoWidth,
              y: p.y * videoHeight,
              z: p.z || 0,
            }));

            // Extract Facial Components
            const leftEyePoints = LEFT_EYE_INDICES.map((i) => pixelPoints[i]);
            const rightEyePoints = RIGHT_EYE_INDICES.map((i) => pixelPoints[i]);
            const mouthPoints = [
              pixelPoints[MOUTH_LEFT_CORNER],
              ...MOUTH_UPPER_POINTS.map((i) => pixelPoints[i]),
              pixelPoints[MOUTH_RIGHT_CORNER],
              ...MOUTH_LOWER_POINTS.map((i) => pixelPoints[i]),
            ];

            const noseTip = pixelPoints[NOSE_TIP_INDEX];
            const chin = pixelPoints[CHIN_INDEX];
            const forehead = pixelPoints[FOREHEAD_INDEX];
            const leftCheek = pixelPoints[LEFT_CHEEK_INDEX];
            const rightCheek = pixelPoints[RIGHT_CHEEK_INDEX];

            const landmarksData: FacialLandmarks = {
              leftEye: leftEyePoints,
              rightEye: rightEyePoints,
              mouth: mouthPoints,
              noseTip,
              chin,
              leftCheek,
              rightCheek,
              faceFound: true,
            };

            // 1. Real EAR Calculation
            const leftEar = calculateEARFromPoints(leftEyePoints);
            const rightEar = calculateEARFromPoints(rightEyePoints);
            const rawEar = (leftEar + rightEar) / 2;
            const ear = Math.round(rawEar * 1000) / 1000;

            // 2. Real MAR Calculation
            const rawMar = calculateMARFromLandmarks(pixelPoints);
            const mar = Math.round(rawMar * 1000) / 1000;

            // 3. Real 3D Head Pose (Pitch, Yaw, Roll)
            const eyeCenterX = (leftEyePoints[0].x + rightEyePoints[0].x) / 2;
            const eyeCenterY = (leftEyePoints[0].y + rightEyePoints[0].y) / 2;
            const eyeDistance = Math.max(1, distance2D(leftEyePoints[0], rightEyePoints[0]));

            // Yaw: horizontal nose offset relative to eye center
            const noseOffsetX = noseTip.x - eyeCenterX;
            const headYaw = Math.round(Math.max(-60, Math.min(60, (noseOffsetX / eyeDistance) * 75)));

            // Pitch: vertical nose position relative to eye-chin distance
            const eyeChinDist = Math.max(1, chin.y - eyeCenterY);
            const noseRelY = (noseTip.y - eyeCenterY) / eyeChinDist;
            const headPitch = Math.round(Math.max(-50, Math.min(50, (noseRelY - 0.52) * 95)));

            // Roll: eye tilt angle
            const dX = rightEyePoints[0].x - leftEyePoints[0].x;
            const dY = rightEyePoints[0].y - leftEyePoints[0].y;
            const headRoll = Math.round((Math.atan2(dY, dX) * 180) / Math.PI);

            // 4. Real Eye Closure & Blink State Machine
            const EAR_CLOSURE_THRESHOLD = 0.20;
            const isEyeCurrentlyClosed = ear < EAR_CLOSURE_THRESHOLD;
            const currentTimestamp = Date.now();

            if (isEyeCurrentlyClosed) {
              if (!this.isEyeClosedState) {
                // Transition OPEN -> CLOSED
                this.isEyeClosedState = true;
                this.eyeClosedStartTimestamp = currentTimestamp;
              }
              this.currentEyeClosedDurationMs = currentTimestamp - this.eyeClosedStartTimestamp;
            } else {
              if (this.isEyeClosedState) {
                // Transition CLOSED -> OPEN (Blink completed)
                const blinkDuration = currentTimestamp - this.eyeClosedStartTimestamp;
                this.isEyeClosedState = false;
                this.currentEyeClosedDurationMs = 0;

                // Validate realistic blink duration (60ms - 800ms)
                if (blinkDuration >= 60 && blinkDuration <= 800) {
                  this.totalBlinksCount++;
                  this.blinkTimestamps.push(currentTimestamp);
                  this.blinkDurations.push(blinkDuration);
                }
              }
            }

            // Clean up blink timestamps older than 60s
            const sixtySecAgo = currentTimestamp - 60000;
            this.blinkTimestamps = this.blinkTimestamps.filter((t) => t > sixtySecAgo);
            const blinkRate = this.blinkTimestamps.length; // Blinks in last minute

            const recentBlinkDurations = this.blinkDurations.slice(-10);
            const avgBlinkDurationMs = recentBlinkDurations.length > 0
              ? Math.round(recentBlinkDurations.reduce((a, b) => a + b, 0) / recentBlinkDurations.length)
              : 180;

            // 5. Real Rolling PERCLOS Calculation
            const deltaMs = this.lastProcessTimestamp > 0 ? currentTimestamp - this.lastProcessTimestamp : 100;
            this.lastProcessTimestamp = currentTimestamp;

            this.eyeClosureHistory.push({
              timestamp: currentTimestamp,
              isClosed: isEyeCurrentlyClosed,
              duration: deltaMs,
            });

            // Evict items outside 30s window
            const windowCutoff = currentTimestamp - this.perclosWindowMs;
            this.eyeClosureHistory = this.eyeClosureHistory.filter((item) => item.timestamp > windowCutoff);

            const totalWindowMs = this.eyeClosureHistory.reduce((sum, item) => sum + item.duration, 0) || 1;
            const closedWindowMs = this.eyeClosureHistory
              .filter((item) => item.isClosed)
              .reduce((sum, item) => sum + item.duration, 0);

            const perclos = Math.round(Math.min(100, (closedWindowMs / totalWindowMs) * 100) * 10) / 10;

            // 6. Real Yawn State Machine
            const MAR_YAWN_THRESHOLD = 0.55;
            const isYawningCurrently = mar > MAR_YAWN_THRESHOLD;

            if (isYawningCurrently) {
              if (!this.isYawningState) {
                this.isYawningState = true;
                this.yawnStartTimestamp = currentTimestamp;
              }
              this.currentYawnDurationMs = currentTimestamp - this.yawnStartTimestamp;
            } else {
              if (this.isYawningState) {
                const yawnDuration = currentTimestamp - this.yawnStartTimestamp;
                this.isYawningState = false;
                this.currentYawnDurationMs = 0;

                // Log yawn if active duration was >= 1.5s
                if (yawnDuration >= 1500) {
                  this.totalYawnsCount++;
                  this.yawnTimestamps.push(currentTimestamp);
                }
              }
            }

            this.yawnTimestamps = this.yawnTimestamps.filter((t) => t > sixtySecAgo);
            const yawnsPerMin = this.yawnTimestamps.length;

            // 7. Real Distraction Classification
            let currentDistraction: DistractionState = 'ROAD_FACING';
            if (headYaw > 22) {
              currentDistraction = 'LOOKING_RIGHT';
            } else if (headYaw < -22) {
              currentDistraction = 'LOOKING_LEFT';
            } else if (headPitch < -16) {
              currentDistraction = 'LOOKING_DOWN'; // Looking at phone/lap
            } else if (headPitch > 18) {
              currentDistraction = 'LOOKING_UP';
            }

            if (currentDistraction !== 'ROAD_FACING') {
              if (this.distractionState === currentDistraction) {
                this.currentDistractionDurationMs = currentTimestamp - this.distractionStartTimestamp;
              } else {
                this.distractionState = currentDistraction;
                this.distractionStartTimestamp = currentTimestamp;
                this.currentDistractionDurationMs = 0;
              }
            } else {
              this.distractionState = 'ROAD_FACING';
              this.currentDistractionDurationMs = 0;
            }

            const visionFeatures: VisionFeatures = {
              ear,
              isEyeClosed: isEyeCurrentlyClosed,
              eyeClosedDurationMs: this.currentEyeClosedDurationMs,
              perclos,
              blinkRate,
              avgBlinkDurationMs,
              totalBlinks: this.totalBlinksCount,
              mar,
              isYawning: this.isYawningState,
              yawnDurationMs: this.currentYawnDurationMs,
              totalYawns: this.totalYawnsCount,
              yawnsPerMin,
              headPitch,
              headYaw,
              headRoll,
              distractionState: this.distractionState,
              distractionDurationMs: this.currentDistractionDurationMs,
            };

            this.callbacks?.onFrame({
              vision: visionFeatures,
              landmarks: landmarksData,
              faceFound: true,
              fps: this.currentFps,
            });
          } else {
            // NO FACE DETECTED in the frame
            this.callbacks?.onFrame({
              vision: null,
              landmarks: {
                leftEye: [],
                rightEye: [],
                mouth: [],
                noseTip: { x: 0, y: 0 },
                chin: { x: 0, y: 0 },
                leftCheek: { x: 0, y: 0 },
                rightCheek: { x: 0, y: 0 },
                faceFound: false,
              },
              faceFound: false,
              fps: this.currentFps,
            });
          }
        } catch (detectErr) {
          console.warn('Face detection step error:', detectErr);
        }
      }
    }

    this.animFrameId = requestAnimationFrame(this.processLoop);
  };
}

export const realFaceTracker = new RealFaceTrackerEngine();
