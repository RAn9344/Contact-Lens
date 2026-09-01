import React from 'react';
import { 
  Glasses, 
  Bluetooth, 
  Activity, 
  Sliders, 
  Cpu, 
  FileCode2, 
  BarChart3, 
  Volume2, 
  VolumeX, 
  AlertTriangle,
  Video,
  Sun,
  Moon,
  Home,
  Eye,
  Bell
} from 'lucide-react';
import { DeviceStatus, RiskLevel } from '../types';

export type ActiveTab = 'home' | 'monitor' | 'insights' | 'alerts' | 'settings';

interface HeaderProps {
  deviceStatus: DeviceStatus;
  riskLevel: RiskLevel;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  alertCount: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onToggleMode: () => void;
  themeMode: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenMLArch: () => void;
  onOpenFirmware: () => void;
  onTriggerEmergency: () => void;
  useWebcam: boolean;
  onToggleWebcam: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  deviceStatus,
  riskLevel,
  activeTab,
  onSelectTab,
  alertCount,
  isMuted,
  onToggleMute,
  onToggleMode,
  themeMode,
  onToggleTheme,
  onOpenMLArch,
  onOpenFirmware,
  onTriggerEmergency,
  useWebcam,
  onToggleWebcam,
}) => {
  const isEmergency = riskLevel === 'EMERGENCY';

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-2xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          {/* Brand & Identity */}
          <div className="flex items-center gap-3 min-w-0">
            <button 
              onClick={() => onSelectTab('home')}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className={`p-2.5 rounded-2xl transition-all duration-300 ${
                isEmergency 
                  ? 'bg-red-500 text-white animate-pulse' 
                  : 'bg-gradient-to-tr from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-500/20 group-hover:scale-105'
              }`}>
                <Glasses className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white tracking-tight leading-none truncate">
                    AI SMART GLASSES
                  </h1>
                  <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-100 text-cyan-800 border border-cyan-200">
                    DRIVER SAFETY
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium hidden sm:block">
                  Fatigue Detection & Emergency Response System
                </p>
              </div>
            </button>
          </div>

          {/* Center Navigation Tabs for One-Tap Access */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => onSelectTab('home')}
              id="nav-home-tab"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'home'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => onSelectTab('monitor')}
              id="nav-monitor-tab"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'monitor'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Live AI Monitor</span>
            </button>

            <button
              onClick={() => onSelectTab('insights')}
              id="nav-insights-tab"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'insights'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Trip Insights</span>
            </button>

            <button
              onClick={() => onSelectTab('alerts')}
              id="nav-alerts-tab"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all relative ${
                activeTab === 'alerts'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Alerts</span>
              {alertCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-mono font-bold bg-amber-500 text-white">
                  {alertCount}
                </span>
              )}
            </button>

            <button
              onClick={() => onSelectTab('settings')}
              id="nav-settings-tab"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'settings'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Settings</span>
            </button>
          </nav>

          {/* Right Status Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0">
            {/* BLE Hardware Status Badge */}
            <button
              onClick={onToggleMode}
              id="toggle-hardware-mode-btn"
              title="Toggle between Real ESP32 BLE Hardware and Simulation Mode"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                deviceStatus.mode === 'HARDWARE'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
              }`}
            >
              <Bluetooth className={`w-3.5 h-3.5 ${deviceStatus.bleConnected ? 'text-emerald-600 animate-pulse' : 'text-slate-400'}`} />
              <span className="hidden xl:inline">
                {deviceStatus.mode === 'HARDWARE' ? 'ESP32 BLE: ON' : 'SIMULATION'}
              </span>
              <span className={`w-2 h-2 rounded-full ${deviceStatus.bleConnected ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            </button>

            {/* Live Camera Feed Toggle */}
            <button
              onClick={onToggleWebcam}
              id="toggle-webcam-btn"
              title={useWebcam ? "Switching to synthetic vision stream" : "Enable live device camera feed"}
              className={`p-2 rounded-xl text-xs font-bold border transition-all ${
                useWebcam 
                  ? 'bg-cyan-500 text-white border-cyan-600 shadow-xs' 
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
              }`}
            >
              <Video className="w-4 h-4" />
            </button>

            {/* Audio Mute / Unmute */}
            <button
              onClick={onToggleMute}
              id="toggle-audio-mute-btn"
              title={isMuted ? "Unmute Buzzer & Audio Alerts" : "Mute Buzzer & Voice Alerts"}
              className={`p-2 rounded-xl text-xs font-medium border transition-colors ${
                isMuted
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
                  : 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800'
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Dark / Light Mode Toggle */}
            <button
              onClick={onToggleTheme}
              id="toggle-theme-mode-btn"
              title={`Switch to ${themeMode === 'light' ? 'Dark' : 'Light'} Mode`}
              className="p-2 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 transition-colors"
            >
              {themeMode === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>

            {/* Quick Research Modals */}
            <div className="hidden lg:flex items-center gap-1 border-l border-slate-200 dark:border-slate-700 pl-2">
              <button
                onClick={onOpenMLArch}
                id="open-ml-arch-btn"
                title="Machine Learning Architecture & Feature Weights"
                className="p-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
              >
                <Cpu className="w-4 h-4 text-purple-600" />
              </button>

              <button
                onClick={onOpenFirmware}
                id="open-firmware-btn"
                title="ESP32 C++ Arduino Firmware Code"
                className="p-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
              >
                <FileCode2 className="w-4 h-4 text-blue-600" />
              </button>
            </div>

            {/* Emergency SOS Trigger Button */}
            <button
              onClick={onTriggerEmergency}
              id="emergency-sos-btn"
              title="Manual Emergency SOS Trigger"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-red-600 hover:bg-red-700 text-white shadow-xs transition-all active:scale-95"
            >
              <AlertTriangle className="w-3.5 h-3.5 animate-bounce" />
              <span>SOS</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <div className="md:hidden flex items-center justify-between gap-1 py-2 border-t border-slate-100 dark:border-slate-800 overflow-x-auto">
          <button
            onClick={() => onSelectTab('home')}
            className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold ${
              activeTab === 'home' ? 'bg-cyan-600 text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>
          <button
            onClick={() => onSelectTab('monitor')}
            className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold ${
              activeTab === 'monitor' ? 'bg-cyan-600 text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>AI Monitor</span>
          </button>
          <button
            onClick={() => onSelectTab('insights')}
            className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold ${
              activeTab === 'insights' ? 'bg-cyan-600 text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Insights</span>
          </button>
          <button
            onClick={() => onSelectTab('alerts')}
            className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold ${
              activeTab === 'alerts' ? 'bg-cyan-600 text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Alerts</span>
          </button>
          <button
            onClick={() => onSelectTab('settings')}
            className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold ${
              activeTab === 'settings' ? 'bg-cyan-600 text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Settings</span>
          </button>
        </div>
      </div>
    </header>
  );
};
