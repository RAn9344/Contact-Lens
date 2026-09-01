import React, { useState, useEffect } from 'react';
import { 
  AlertOctagon, 
  MapPin, 
  PhoneCall, 
  Navigation, 
  ShieldAlert, 
  Clock, 
  X, 
  CheckCircle,
  Hospital,
  Car,
  Flame,
  Send
} from 'lucide-react';
import { GpsLocation, RiskLevel } from '../types';

interface GpsEmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  riskScore: number;
  riskLevel: RiskLevel;
  gpsLocation: GpsLocation;
}

export const GpsEmergencyModal: React.FC<GpsEmergencyModalProps> = ({
  isOpen,
  onClose,
  riskScore,
  riskLevel,
  gpsLocation,
}) => {
  const [countdown, setCountdown] = useState<number>(5);
  const [isDispatched, setIsDispatched] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) {
      setCountdown(5);
      setIsDispatched(false);
      return;
    }

    if (countdown > 0 && !isDispatched) {
      const timer = setTimeout(() => {
        setCountdown((c) => c - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      setIsDispatched(true);
    }
  }, [isOpen, countdown, isDispatched]);

  if (!isOpen) return null;

  const handleManualDispatch = () => {
    setCountdown(0);
    setIsDispatched(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border-4 border-red-500 overflow-hidden">
        {/* Emergency Header Banner */}
        <div className="bg-red-600 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-700 rounded-2xl animate-bounce">
              <Flame className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold tracking-tight">
                EMERGENCY DETECTED
              </h2>
              <p className="text-xs text-red-100 font-medium">
                Possible severe micro-sleep or driver incapacitation identified.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            id="close-emergency-modal-btn"
            className="p-2 rounded-xl bg-red-700/80 hover:bg-red-700 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Dispatch Countdown Alert Box */}
          <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${
            isDispatched 
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100' 
              : 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-700 text-red-950 dark:text-red-100'
          }`}>
            <div className="flex items-center gap-3 text-left">
              <Clock className={`w-8 h-8 ${isDispatched ? 'text-emerald-600' : 'text-red-600 animate-spin'}`} />
              <div>
                <h4 className="font-extrabold text-sm sm:text-base">
                  {isDispatched ? 'EMERGENCY BEACON DISPATCHED' : `AUTOMATIC SOS TRANSMISSION IN ${countdown}s`}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {isDispatched
                    ? 'Live GPS telemetry transmitted to Emergency Safety Contact and Fleet Support.'
                    : 'If the driver is safe and intentional, cancel immediately.'}
                </p>
              </div>
            </div>

            {/* Actions: Cancel vs Send Alert Immediately */}
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              {!isDispatched ? (
                <>
                  <button
                    onClick={onClose}
                    id="cancel-emergency-btn"
                    className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold rounded-xl shadow-xs transition-all"
                  >
                    Cancel ({countdown}s)
                  </button>
                  <button
                    onClick={handleManualDispatch}
                    id="send-emergency-alert-btn"
                    className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold rounded-xl shadow-xs transition-all flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Alert Now</span>
                  </button>
                </>
              ) : (
                <span className="px-4 py-2 bg-emerald-600 text-white text-xs font-extrabold rounded-xl shadow-xs">
                  ✓ Transmitted
                </span>
              )}
            </div>
          </div>

          {/* Interactive Map & Telemetry Coordinates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Map Vector Stage */}
            <div className="relative h-52 bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 flex flex-col justify-between p-3">
              {/* Map grid lines */}
              <div className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#38bdf8_1px,transparent_1px),linear-gradient(to_bottom,#38bdf8_1px,transparent_1px)] bg-[size:24px_24px]" />

              <div className="relative z-10 flex justify-between items-center text-[10px] font-mono text-cyan-400">
                <span>GPS 3D FIX: ACTIVE</span>
                <span>SPEED: {gpsLocation.speedKmh} KM/H</span>
              </div>

              {/* Center Vehicle Marker & Beacon Ping */}
              <div className="relative z-10 flex flex-col items-center justify-center">
                <div className="relative flex items-center justify-center">
                  <div className="absolute w-20 h-20 bg-red-500/20 rounded-full animate-ping" />
                  <div className="absolute w-12 h-12 bg-red-500/40 rounded-full animate-pulse" />
                  <div className="w-9 h-9 bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg">
                    <Car className="w-5 h-5" />
                  </div>
                </div>
                <span className="text-[11px] font-bold text-white bg-slate-950/90 px-2 py-0.5 rounded mt-2 border border-slate-700">
                  {gpsLocation.roadName}
                </span>
              </div>

              <div className="relative z-10 text-[10px] font-mono text-slate-400 truncate">
                LAT: {gpsLocation.latitude.toFixed(4)} | LON: {gpsLocation.longitude.toFixed(4)}
              </div>
            </div>

            {/* Emergency Details & Routing */}
            <div className="space-y-3 flex flex-col justify-between">
              {/* Nearest Rest Stop / Medical */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                  <Hospital className="w-4 h-4 text-red-600" />
                  <span>Nearest Safe Rest Stop</span>
                </div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {gpsLocation.nearestRestStop.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                  Distance: {gpsLocation.nearestRestStop.distanceKm} km (~{gpsLocation.nearestRestStop.etaMin} mins away)
                </p>
              </div>

              {/* Emergency Contact */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                  <PhoneCall className="w-4 h-4 text-emerald-600" />
                  <span>Primary Emergency Contact</span>
                </div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {gpsLocation.emergencyContact.name} ({gpsLocation.emergencyContact.relationship})
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                  Phone: {gpsLocation.emergencyContact.phone}
                </p>
              </div>

              {/* Vehicle Status Summary */}
              <div className="p-3 bg-red-50 dark:bg-red-950/30 rounded-2xl border border-red-200 dark:border-red-800 flex items-center justify-between text-xs font-bold text-red-800 dark:text-red-300">
                <span>Fatigue Risk Index: {riskScore}/100</span>
                <span>Smart Glasses Buzzer: ACTIVE</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 bg-slate-100 dark:bg-slate-700/60 rounded-xl transition-colors"
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
};
