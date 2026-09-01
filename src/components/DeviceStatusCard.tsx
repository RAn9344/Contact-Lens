import React from 'react';
import { Cpu, Camera, Radio, Bluetooth, Battery, Vibrate, Volume2, CheckCircle2, XCircle } from 'lucide-react';
import { DeviceStatus } from '../types';

interface DeviceStatusCardProps {
  deviceStatus: DeviceStatus;
  onTestVibration: () => void;
  onTestBuzzer: () => void;
}

export const DeviceStatusCard: React.FC<DeviceStatusCardProps> = ({
  deviceStatus,
  onTestVibration,
  onTestBuzzer,
}) => {
  const items = [
    {
      name: 'ESP32 MCU',
      status: deviceStatus.esp32Connected ? 'Connected' : 'Offline',
      active: deviceStatus.esp32Connected,
      icon: <Cpu className="w-4 h-4 text-cyan-600" />,
      detail: 'ESP32-PICO 240MHz',
    },
    {
      name: 'Vision Sensor',
      status: deviceStatus.cameraActive ? 'Active 30fps' : 'Standby',
      active: deviceStatus.cameraActive,
      icon: <Camera className="w-4 h-4 text-blue-600" />,
      detail: 'OV2640 / WebCam',
    },
    {
      name: 'MPU6050 IMU',
      status: deviceStatus.imuActive ? 'Active 20Hz' : 'Standby',
      active: deviceStatus.imuActive,
      icon: <Radio className="w-4 h-4 text-indigo-600" />,
      detail: 'I2C 0x68 6-Axis',
    },
    {
      name: 'Bluetooth BLE',
      status: deviceStatus.bleConnected ? 'GATT Synced' : 'Disconnected',
      active: deviceStatus.bleConnected,
      icon: <Bluetooth className="w-4 h-4 text-emerald-600" />,
      detail: `RSSI: ${deviceStatus.rssi} dBm`,
    },
  ];

  return (
    <div id="device-status-card" className="glass-panel rounded-2xl p-5 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-slate-700" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            SMART GLASSES HARDWARE TELEMETRY
          </h3>
        </div>

        {/* Battery Indicator */}
        <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-100 rounded-lg border border-slate-200 text-xs font-mono font-bold text-slate-700">
          <Battery className={`w-3.5 h-3.5 ${deviceStatus.batteryPct > 20 ? 'text-emerald-500' : 'text-red-500 animate-pulse'}`} />
          <span>{deviceStatus.batteryPct}%</span>
        </div>
      </div>

      {/* Hardware Status Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {items.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="p-1.5 rounded-lg bg-white shadow-2xs">
                {item.icon}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800 truncate">{item.name}</p>
                <p className="text-[10px] text-slate-400 font-mono truncate">{item.detail}</p>
              </div>
            </div>
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
              item.active ? 'bg-emerald-500 shadow-xs shadow-emerald-400' : 'bg-slate-300'
            }`} />
          </div>
        ))}
      </div>

      {/* Actuator State & Diagnostic Manual Test Buttons */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
          <span>ACTUATORS:</span>
          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
            deviceStatus.vibrationMotorOn ? 'bg-orange-100 text-orange-700 border-orange-200 animate-pulse' : 'bg-slate-100 text-slate-500 border-slate-200'
          }`}>
            VIB: {deviceStatus.vibrationMotorOn ? 'ON' : 'OFF'}
          </span>
          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
            deviceStatus.buzzerOn ? 'bg-red-100 text-red-700 border-red-200 animate-pulse' : 'bg-slate-100 text-slate-500 border-slate-200'
          }`}>
            BUZZ: {deviceStatus.buzzerOn ? 'ON' : 'OFF'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={onTestVibration}
            id="test-haptic-btn"
            title="Send test vibration pulse command to ESP32"
            className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors text-xs font-semibold flex items-center gap-1"
          >
            <Vibrate className="w-3.5 h-3.5 text-orange-500" />
            <span className="hidden sm:inline">Test Vib</span>
          </button>

          <button
            onClick={onTestBuzzer}
            id="test-buzzer-btn"
            title="Send test audio buzzer pulse to ESP32"
            className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors text-xs font-semibold flex items-center gap-1"
          >
            <Volume2 className="w-3.5 h-3.5 text-red-500" />
            <span className="hidden sm:inline">Test Tone</span>
          </button>
        </div>
      </div>
    </div>
  );
};
