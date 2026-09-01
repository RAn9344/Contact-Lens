import React, { useEffect, useState } from 'react';
import { ShieldCheck, AlertTriangle, AlertOctagon, Flame, X, Info } from 'lucide-react';
import { RiskLevel } from '../types';

export interface ToastMessage {
  id: string;
  level: RiskLevel;
  title: string;
  message: string;
  timestamp: number;
}

interface ToastNotificationProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({ toast, onDismiss }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (toast) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(onDismiss, 300);
      }, 4500);
      return () => clearTimeout(timer);
    } else {
      setVisible(false);
    }
  }, [toast, onDismiss]);

  if (!toast || !visible) return null;

  const getStyle = () => {
    switch (toast.level) {
      case 'SAFE':
        return {
          bg: 'bg-emerald-50 border-emerald-300 text-emerald-950',
          icon: <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />,
          dot: 'bg-emerald-500',
        };
      case 'WARNING':
        return {
          bg: 'bg-amber-50 border-amber-300 text-amber-950',
          icon: <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />,
          dot: 'bg-amber-500',
        };
      case 'HIGH_RISK':
        return {
          bg: 'bg-orange-50 border-orange-300 text-orange-950 shadow-lg ring-1 ring-orange-400',
          icon: <AlertOctagon className="w-5 h-5 text-orange-600 flex-shrink-0 animate-pulse" />,
          dot: 'bg-orange-500',
        };
      case 'EMERGENCY':
        return {
          bg: 'bg-red-100 border-red-400 text-red-950 shadow-xl ring-2 ring-red-500 animate-bounce',
          icon: <Flame className="w-5 h-5 text-red-600 flex-shrink-0" />,
          dot: 'bg-red-600',
        };
    }
  };

  const style = getStyle();

  return (
    <div 
      id="floating-toast-alert"
      className="fixed bottom-6 right-4 sm:right-6 z-50 max-w-sm w-full transition-all duration-300 transform translate-y-0 opacity-100"
    >
      <div className={`p-4 rounded-2xl border shadow-xl flex items-start gap-3 backdrop-blur-md ${style.bg}`}>
        {style.icon}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${style.dot}`} />
            <h4 className="text-xs font-extrabold uppercase tracking-wide">
              {toast.title}
            </h4>
          </div>
          <p className="text-xs font-medium mt-1 leading-snug">
            {toast.message}
          </p>
        </div>
        <button
          onClick={() => {
            setVisible(false);
            setTimeout(onDismiss, 200);
          }}
          className="p-1 rounded-lg hover:bg-black/5 text-slate-500 transition-colors"
          title="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
