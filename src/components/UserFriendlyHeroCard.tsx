import React, { useState } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  AlertOctagon, 
  Flame, 
  Eye, 
  Smile, 
  Compass, 
  CheckCircle2, 
  AlertCircle, 
  ChevronDown, 
  ChevronUp,
  Sparkles,
  Info,
  Smartphone,
  Activity,
  HeartPulse
} from 'lucide-react';
import { RiskLevel, DriverState, VisionFeatures, ImuData, ExplainabilityData, FactorContribution } from '../types';

interface UserFriendlyHeroCardProps {
  score: number | null;
  level: RiskLevel;
  driverState: DriverState;
  vision: VisionFeatures | null;
  imu: ImuData | null;
  explainability: ExplainabilityData;
  contributions: FactorContribution[];
  cameraActive: boolean;
  faceDetected: boolean;
  onStartCamera: () => void;
  onStopCamera: () => void;
  onTriggerEmergency?: () => void;
}

export const UserFriendlyHeroCard: React.FC<UserFriendlyHeroCardProps> = ({
  score,
  level,
  driverState,
  vision,
  imu,
  explainability,
  contributions,
  cameraActive,
  faceDetected,
  onStartCamera,
  onStopCamera,
  onTriggerEmergency,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Status mapping
  const getStatusConfig = () => {
    if (!cameraActive) {
      return {
        title: 'CAMERA IS OFF',
        subtitle: 'Start real-time camera to begin AI driver safety monitoring.',
        themeColor: '#64748b',
        bgGradient: 'from-slate-500/10 via-slate-500/5 to-transparent',
        badgeBg: 'bg-slate-100 text-slate-700 border-slate-300',
        gaugeGradientStart: '#94a3b8',
        gaugeGradientEnd: '#64748b',
        icon: <AlertCircle className="w-8 h-8 text-slate-500" />,
        cardBorder: 'border-slate-300',
        advice: 'Camera is currently inactive. Click Start Camera to begin live face tracking.',
        adviceBg: 'bg-slate-50 border-slate-200 text-slate-700',
      };
    }

    if (!faceDetected || !vision) {
      return {
        title: 'FACE NOT DETECTED',
        subtitle: 'Camera is active. Position your face in view to begin biometric evaluation.',
        themeColor: '#0284c7',
        bgGradient: 'from-sky-500/10 via-sky-500/5 to-transparent',
        badgeBg: 'bg-sky-100 text-sky-800 border-sky-300 animate-pulse',
        gaugeGradientStart: '#38bdf8',
        gaugeGradientEnd: '#0284c7',
        icon: <Eye className="w-8 h-8 text-sky-600 animate-spin" style={{ animationDuration: '4s' }} />,
        cardBorder: 'border-sky-300',
        advice: 'Align your face with the camera lens. MediaPipe 468-point landmarker is scanning.',
        adviceBg: 'bg-sky-50 border-sky-200 text-sky-900',
      };
    }

    switch (level) {
      case 'SAFE':
        return {
          title: 'DRIVER SAFE',
          subtitle: 'Driver is alert, attentive, and focused on the road.',
          themeColor: '#10b981',
          bgGradient: 'from-emerald-500/10 via-emerald-500/5 to-transparent',
          badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
          gaugeGradientStart: '#10b981',
          gaugeGradientEnd: '#059669',
          icon: <ShieldCheck className="w-8 h-8 text-emerald-600" />,
          cardBorder: 'border-emerald-200',
          advice: 'All biometric safety parameters are optimal. Maintain safe driving.',
          adviceBg: 'bg-emerald-50 border-emerald-200 text-emerald-900',
        };
      case 'WARNING':
        return {
          title: 'PLEASE BE CAREFUL',
          subtitle: 'Early fatigue or attention drift indicators detected.',
          themeColor: '#f59e0b',
          bgGradient: 'from-amber-500/15 via-amber-500/5 to-transparent',
          badgeBg: 'bg-amber-100 text-amber-900 border-amber-300',
          gaugeGradientStart: '#f59e0b',
          gaugeGradientEnd: '#d97706',
          icon: <AlertTriangle className="w-8 h-8 text-amber-600" />,
          cardBorder: 'border-amber-300 shadow-amber-500/10',
          advice: 'Fatigue signs emerging. Consider reducing continuous driving time or taking a rest stop.',
          adviceBg: 'bg-amber-50 border-amber-200 text-amber-900',
        };
      case 'HIGH_RISK':
        return {
          title: 'HIGH FATIGUE RISK',
          subtitle: 'Severe drowsiness detected. Smart glasses vibration active.',
          themeColor: '#ea580c',
          bgGradient: 'from-orange-500/20 via-orange-500/5 to-transparent',
          badgeBg: 'bg-orange-100 text-orange-900 border-orange-300',
          gaugeGradientStart: '#ea580c',
          gaugeGradientEnd: '#c2410c',
          icon: <AlertOctagon className="w-8 h-8 text-orange-600 animate-pulse" />,
          cardBorder: 'border-orange-400 ring-2 ring-orange-200',
          advice: 'Immediate rest recommended! Haptic warning active on glasses.',
          adviceBg: 'bg-orange-50 border-orange-200 text-orange-900',
        };
      case 'EMERGENCY':
        return {
          title: 'CRITICAL EMERGENCY',
          subtitle: 'Prolonged micro-sleep or head drop detected. Immediate SOS protocol engaged.',
          themeColor: '#ef4444',
          bgGradient: 'from-red-500/25 via-red-500/10 to-transparent',
          badgeBg: 'bg-red-100 text-red-900 border-red-400 animate-pulse',
          gaugeGradientStart: '#ef4444',
          gaugeGradientEnd: '#b91c1c',
          icon: <Flame className="w-8 h-8 text-red-600 animate-bounce" />,
          cardBorder: 'border-red-500 ring-4 ring-red-200 animate-emergency',
          advice: 'CRITICAL: Driver is unresponsive or suffering severe micro-sleep.',
          adviceBg: 'bg-red-50 border-red-300 text-red-950 font-bold',
        };
    }
  };

  const status = getStatusConfig();

  // Simplified Status values
  const eyeText = !cameraActive || !vision
    ? '--'
    : vision.isEyeClosed
    ? 'Closed (Alert)'
    : vision.perclos > 25
    ? 'Drowsy Flutter'
    : 'Normal (Open)';

  const fatigueText = !cameraActive || !vision
    ? '--'
    : level === 'SAFE'
    ? 'Low'
    : level === 'WARNING'
    ? 'Moderate'
    : 'High';

  const attentionText = !cameraActive || !vision
    ? '--'
    : vision.distractionState === 'ROAD_FACING'
    ? 'Good (Road)'
    : vision.distractionState.replace('_', ' ');

  const headPosText = !cameraActive || !vision
    ? '--'
    : imu?.isNodding
    ? 'Nod Jerk'
    : Math.abs(vision.headPitch) > 18 || (imu && imu.headTiltAngle > 22)
    ? 'Tilted'
    : 'Normal';

  // Gauge Geometry
  const displayScore = score !== null ? score : 0;
  const radius = 64;
  const strokeWidth = 12;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const arcLength = circumference * (260 / 360);
  const strokeDashoffset = arcLength - (displayScore / 100) * arcLength;

  return (
    <div 
      id="driver-safety-hero-card"
      className={`glass-panel rounded-3xl p-5 sm:p-7 relative overflow-hidden transition-all duration-300 border-2 ${status.cardBorder} bg-gradient-to-br ${status.bgGradient}`}
    >
      {/* Top Section: Header & Safety Status Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <HeartPulse className="w-4 h-4 text-cyan-600" />
            <span>DRIVER SAFETY STATUS</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            {status.title}
          </h2>
          <p className="text-sm text-slate-600 font-medium mt-0.5 max-w-xl">
            {status.subtitle}
          </p>
        </div>

        {/* State Badge & Camera Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={cameraActive ? onStopCamera : onStartCamera}
            id="hero-camera-toggle-btn"
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-98 ${
              cameraActive
                ? 'bg-rose-600 hover:bg-rose-700 text-white border border-rose-700'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-700 animate-bounce'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>{cameraActive ? 'Stop Camera' : 'Start Real-Time Camera'}</span>
          </button>

          <div className={`flex items-center gap-2.5 px-4 py-2 rounded-2xl border shadow-xs ${status.badgeBg}`}>
            {status.icon}
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider opacity-80">CURRENT STATUS</p>
              <p className="text-sm font-extrabold tracking-tight">{status.title}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Center Area: Visual Gauge + 4 Clean Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center py-6">
        {/* Left: Circular Risk Score Visual (5 cols) */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-3 bg-white/70 rounded-2xl border border-slate-200/60 shadow-xs">
          <div className="relative flex items-center justify-center">
            <svg
              height={radius * 2}
              width={radius * 2}
              className="transform -rotate-[220deg] drop-shadow-xs"
            >
              <defs>
                <linearGradient id="heroRiskGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={status.gaugeGradientStart} />
                  <stop offset="100%" stopColor={status.gaugeGradientEnd} />
                </linearGradient>
                <linearGradient id="heroTrackGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#e2e8f0" />
                  <stop offset="100%" stopColor="#cbd5e1" />
                </linearGradient>
              </defs>

              {/* Background Track */}
              <circle
                stroke="url(#heroTrackGradient)"
                fill="transparent"
                strokeWidth={strokeWidth}
                strokeDasharray={`${arcLength} ${circumference}`}
                strokeLinecap="round"
                r={normalizedRadius}
                cx={radius}
                cy={radius}
              />

              {/* Animated Progress Arc */}
              <circle
                stroke="url(#heroRiskGradient)"
                fill="transparent"
                strokeWidth={strokeWidth}
                strokeDasharray={`${arcLength} ${circumference}`}
                style={{
                  strokeDashoffset,
                  transition: 'stroke-dashoffset 0.4s ease-out, stroke 0.4s ease',
                }}
                strokeLinecap="round"
                r={normalizedRadius}
                cx={radius}
                cy={radius}
              />
            </svg>

            {/* Center Score */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-2">
              <span className="text-4xl font-extrabold tracking-tight text-slate-900 leading-none">
                {score !== null ? score : '--'}
              </span>
              <span className="text-[11px] font-bold text-slate-400 mt-1 uppercase tracking-wider">
                {score !== null ? 'RISK / 100' : 'WAITING FOR AI'}
              </span>
            </div>
          </div>

          <div className="text-center mt-2">
            <p className="text-xs font-semibold text-slate-700">
              {cameraActive ? (faceDetected ? 'Real-Time Biometric Score' : 'Face Detection in Progress') : 'Camera Inactive'}
            </p>
            <p className="text-[11px] text-slate-500 font-medium">
              {cameraActive 
                ? (faceDetected ? 'Live processing via MediaPipe FaceLandmarker' : 'Looking for driver face...')
                : 'Click Start Camera above to activate AI monitoring'}
            </p>
          </div>
        </div>

        {/* Right: 4 Clean & Simple Indicator Cards (7 cols) */}
        <div className="md:col-span-7 grid grid-cols-2 gap-3">
          {/* 1. Eyes Card */}
          <div className="bg-white/80 rounded-2xl p-3.5 border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-lg">👁</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                !vision
                  ? 'bg-slate-100 text-slate-600 border-slate-200'
                  : vision.isEyeClosed 
                  ? 'bg-red-100 text-red-700 border-red-200' 
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}>
                {!vision ? '--' : vision.isEyeClosed ? 'Alert' : 'Nominal'}
              </span>
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase mt-2">Eyes</p>
            <p className="text-base font-extrabold text-slate-900 mt-0.5 truncate">{eyeText}</p>
          </div>

          {/* 2. Fatigue Card */}
          <div className="bg-white/80 rounded-2xl p-3.5 border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-lg">😴</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                !vision
                  ? 'bg-slate-100 text-slate-600 border-slate-200'
                  : level === 'SAFE' 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                  : level === 'WARNING' 
                  ? 'bg-amber-100 text-amber-800 border-amber-200' 
                  : 'bg-red-100 text-red-700 border-red-200'
              }`}>
                {!vision ? '--' : fatigueText}
              </span>
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase mt-2">Fatigue</p>
            <p className="text-base font-extrabold text-slate-900 mt-0.5 truncate">{fatigueText === '--' ? '--' : `${fatigueText} Risk`}</p>
          </div>

          {/* 3. Attention Card */}
          <div className="bg-white/80 rounded-2xl p-3.5 border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-lg">👀</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                !vision
                  ? 'bg-slate-100 text-slate-600 border-slate-200'
                  : vision.distractionState === 'ROAD_FACING' 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                  : 'bg-amber-100 text-amber-800 border-amber-200'
              }`}>
                {!vision ? '--' : vision.distractionState === 'ROAD_FACING' ? 'Forward' : 'Drift'}
              </span>
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase mt-2">Attention</p>
            <p className="text-base font-extrabold text-slate-900 mt-0.5 truncate">{attentionText}</p>
          </div>

          {/* 4. Head Position Card */}
          <div className="bg-white/80 rounded-2xl p-3.5 border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-lg">🧠</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                !vision
                  ? 'bg-slate-100 text-slate-600 border-slate-200'
                  : imu?.isNodding 
                  ? 'bg-red-100 text-red-700 border-red-200' 
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}>
                {!vision ? '--' : imu?.isNodding ? 'Nod Jerk' : 'Stable'}
              </span>
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase mt-2">Head Position</p>
            <p className="text-base font-extrabold text-slate-900 mt-0.5 truncate">{headPosText}</p>
          </div>
        </div>
      </div>

      {/* Friendly AI Explanation & Real-Time Rationale Checklist */}
      <div className="mt-2 pt-5 border-t border-slate-200/80 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Why is the risk at this level?
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-medium hidden sm:inline">
            Intelligent Multi-Factor AI Diagnosis
          </span>
        </div>

        {/* Human-Readable Checklist */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* Eye closure check */}
          <div className={`p-2.5 rounded-xl border flex items-center gap-2.5 ${
            !vision
              ? 'bg-slate-50 border-slate-200 text-slate-500'
              : vision.isEyeClosed 
              ? 'bg-red-50/80 border-red-200 text-red-900' 
              : 'bg-white/80 border-slate-200 text-slate-800'
          }`}>
            {!vision ? (
              <span className="text-slate-400 font-mono text-xs">--</span>
            ) : vision.isEyeClosed ? (
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            )}
            <span className="text-xs font-semibold">
              {!vision
                ? 'Camera off or face not detected'
                : vision.isEyeClosed 
                ? `⚠️ Eye closure detected (${(vision.eyeClosedDurationMs/1000).toFixed(1)}s, EAR ${vision.ear.toFixed(2)})` 
                : `✓ Driver eyes open (EAR: ${vision.ear.toFixed(2)}) & blinking normally`}
            </span>
          </div>

          {/* Yawning check */}
          <div className={`p-2.5 rounded-xl border flex items-center gap-2.5 ${
            !vision
              ? 'bg-slate-50 border-slate-200 text-slate-500'
              : vision.isYawning 
              ? 'bg-amber-50/80 border-amber-200 text-amber-900' 
              : 'bg-white/80 border-slate-200 text-slate-800'
          }`}>
            {!vision ? (
              <span className="text-slate-400 font-mono text-xs">--</span>
            ) : vision.isYawning ? (
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            )}
            <span className="text-xs font-semibold">
              {!vision
                ? 'Waiting for video stream'
                : vision.isYawning 
                ? `⚠️ Active yawning detected (MAR ${vision.mar.toFixed(2)})` 
                : `✓ No yawning (MAR: ${vision.mar.toFixed(2)})`}
            </span>
          </div>

          {/* Attention / Gaze check */}
          <div className={`p-2.5 rounded-xl border flex items-center gap-2.5 ${
            !vision
              ? 'bg-slate-50 border-slate-200 text-slate-500'
              : vision.distractionState !== 'ROAD_FACING' 
              ? 'bg-amber-50/80 border-amber-200 text-amber-900' 
              : 'bg-white/80 border-slate-200 text-slate-800'
          }`}>
            {!vision ? (
              <span className="text-slate-400 font-mono text-xs">--</span>
            ) : vision.distractionState !== 'ROAD_FACING' ? (
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            )}
            <span className="text-xs font-semibold">
              {!vision
                ? 'Waiting for gaze tracking'
                : vision.distractionState !== 'ROAD_FACING' 
                ? `⚠️ Gaze diverted: ${vision.distractionState.replace('_', ' ')} (${(vision.distractionDurationMs/1000).toFixed(1)}s)` 
                : '✓ Driver gaze facing forward onto the road'}
            </span>
          </div>

          {/* Head Pose / IMU check */}
          <div className={`p-2.5 rounded-xl border flex items-center gap-2.5 ${
            !vision
              ? 'bg-slate-50 border-slate-200 text-slate-500'
              : (imu && imu.isNodding) || Math.abs(vision.headPitch) > 18 
              ? 'bg-orange-50/80 border-orange-200 text-orange-900' 
              : 'bg-white/80 border-slate-200 text-slate-800'
          }`}>
            {!vision ? (
              <span className="text-slate-400 font-mono text-xs">--</span>
            ) : (imu && imu.isNodding) || Math.abs(vision.headPitch) > 18 ? (
              <AlertCircle className="w-4 h-4 text-orange-600 flex-shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            )}
            <span className="text-xs font-semibold">
              {!vision
                ? 'Head pose inactive'
                : imu?.isNodding 
                ? '⚠️ Sudden micro-sleep nod jerk detected by IMU' 
                : Math.abs(vision.headPitch) > 18 
                ? `⚠️ Head pitch tilted (${vision.headPitch}°)` 
                : '✓ Head pose and orientation stable'}
            </span>
          </div>
        </div>

        {/* Recommended Action / Guidance Banner */}
        <div className={`p-3.5 rounded-2xl border flex items-start gap-3 ${status.adviceBg}`}>
          <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-xs">
            <span className="font-bold">Recommended Action: </span>
            <span>{explainability.summarySentence}</span>
          </div>
        </div>

        {/* Collapsible "View Advanced AI Details" Toggle Button */}
        <div className="pt-2 flex flex-col items-center">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            id="toggle-advanced-ai-details-btn"
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white/90 hover:bg-white border border-slate-200 shadow-2xs hover:shadow-xs transition-all active:scale-98"
          >
            <span>{showAdvanced ? 'Hide Advanced AI Details' : 'View Advanced AI Details'}</span>
            {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {/* Collapsible Details Content */}
          {showAdvanced && (
            <div className="w-full mt-4 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs animate-in fade-in slide-in-from-top-2 duration-200 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-600" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    RESEARCH-GRADE BIOMETRIC & SENSOR METRICS
                  </h4>
                </div>
                <span className="text-[11px] font-mono text-slate-500">
                  {vision ? 'Live 30 FPS Processing' : 'Awaiting Video'}
                </span>
              </div>

              {/* Numerical Metrics Matrix */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">EAR (Eye Aspect)</p>
                  <p className="text-sm font-bold font-mono text-slate-800 mt-0.5">
                    {vision ? vision.ear.toFixed(3) : '--'}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Threshold: &lt; 0.20</p>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">PERCLOS (30s Rolling)</p>
                  <p className="text-sm font-bold font-mono text-slate-800 mt-0.5">
                    {vision ? `${vision.perclos.toFixed(1)}%` : '--'}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Alert at &gt; 25%</p>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">MAR (Mouth Aspect)</p>
                  <p className="text-sm font-bold font-mono text-slate-800 mt-0.5">
                    {vision ? vision.mar.toFixed(3) : '--'}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Yawn threshold: &gt; 0.55</p>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">3D Head Pose</p>
                  <p className="text-xs font-bold font-mono text-slate-800 mt-0.5">
                    {vision ? `P:${vision.headPitch}° Y:${vision.headYaw}° R:${vision.headRoll}°` : '--'}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Pitch / Yaw / Roll</p>
                </div>
              </div>

              {/* Factor Contribution Breakdown */}
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-400 tracking-wider mb-2">
                  Factor Risk Contribution Weights (Total: {score !== null ? `${score}/100` : '--'})
                </p>
                {contributions.length > 0 ? (
                  <div className="space-y-2">
                    {contributions.map((c) => (
                      <div key={c.key} className="flex items-center gap-3 text-xs">
                        <div className="w-32 truncate font-semibold text-slate-700">{c.name}</div>
                        <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div 
                            className="h-full bg-cyan-600 rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(100, (c.weightedPoints / 30) * 100)}%` }}
                          />
                        </div>
                        <span className="w-16 text-right font-mono font-bold text-slate-800">
                          +{c.weightedPoints.toFixed(1)} pts
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No active facial landmarks to compute risk contributions.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
