/**
 * ESP32 BLE GATT Bridge & Protocol Transceiver
 * Supports both Web Bluetooth API (real hardware) and simulated BLE transceiver.
 */

export interface BlePacket {
  ax: number;
  ay: number;
  az: number;
  gx: number;
  gy: number;
  gz: number;
  pitch: number;
  roll: number;
  nodJerk: boolean;
  nodCount: number;
  batteryPct: number;
  rssi: number;
  vibrating: boolean;
  buzzerActive: boolean;
  timestamp: number;
}

export type BleDataListener = (packet: BlePacket) => void;
export type BleConnectionListener = (connected: boolean) => void;

class Esp32BleBridge {
  private device: any = null;
  private gattServer: any = null;
  private txCharacteristic: any = null;
  private rxCharacteristic: any = null;
  private isConnected: boolean = false;
  private isRealHardware: boolean = false;
  private dataListeners: BleDataListener[] = [];
  private connectionListeners: BleConnectionListener[] = [];
  private nodCounter: number = 0;

  // BLE UUIDs for Custom ESP32 Smart Glasses
  public readonly SERVICE_UUID = '4fafc201-1fb5-459e-8fcc-c5c9c331914b';
  public readonly CHAR_RX_UUID = 'beb5483e-36e1-4688-b7f5-ea07361b26a8'; // ESP32 -> App (Notify)
  public readonly CHAR_TX_UUID = '8b47e24b-3259-4d6b-b2b7-a396e987c6b5'; // App -> ESP32 (Write)

  public onData(cb: BleDataListener): () => void {
    this.dataListeners.push(cb);
    return () => {
      this.dataListeners = this.dataListeners.filter((l) => l !== cb);
    };
  }

  public onConnectionChange(cb: BleConnectionListener): () => void {
    this.connectionListeners.push(cb);
    return () => {
      this.connectionListeners = this.connectionListeners.filter((l) => l !== cb);
    };
  }

  public addDataListener(cb: BleDataListener) {
    this.dataListeners.push(cb);
  }

  public removeDataListener(cb: BleDataListener) {
    this.dataListeners = this.dataListeners.filter((l) => l !== cb);
  }

  public getIsConnected(): boolean {
    return this.isConnected;
  }

  public getIsRealHardware(): boolean {
    return this.isRealHardware;
  }

  /**
   * Request pairing with physical ESP32 Smart Glasses over Web Bluetooth API
   */
  public async connectRealHardware(): Promise<boolean> {
    if (typeof navigator === 'undefined' || !(navigator as any).bluetooth) {
      throw new Error('Web Bluetooth is not supported in this browser. Use Chrome/Edge over HTTPS.');
    }

    try {
      this.device = await (navigator as any).bluetooth.requestDevice({
        filters: [{ namePrefix: 'SMART_GLASSES' }, { namePrefix: 'ESP32' }, { namePrefix: 'GLASSES' }],
        optionalServices: [this.SERVICE_UUID, 'battery_service', 'generic_access'],
      });

      this.device.addEventListener('gattserverdisconnected', this.onDisconnected.bind(this));
      this.gattServer = await this.device.gatt.connect();

      const service = await this.gattServer.getPrimaryService(this.SERVICE_UUID);
      this.rxCharacteristic = await service.getCharacteristic(this.CHAR_RX_UUID);
      this.txCharacteristic = await service.getCharacteristic(this.CHAR_TX_UUID);

      await this.rxCharacteristic.startNotifications();
      this.rxCharacteristic.addEventListener('characteristicvaluechanged', this.handleIncomingNotification.bind(this));

      this.isConnected = true;
      this.isRealHardware = true;
      this.notifyConnectionState(true);
      return true;
    } catch (err: any) {
      console.warn('Bluetooth connection cancelled or failed:', err);
      return false;
    }
  }

  public disconnect() {
    if (this.device && this.device.gatt && this.device.gatt.connected) {
      this.device.gatt.disconnect();
    }
    this.isConnected = false;
    this.isRealHardware = false;
    this.notifyConnectionState(false);
  }

  /**
   * Send control alert command to ESP32 Smart Glasses
   * Command types: 'ALERT_WARNING' | 'ALERT_HIGH_RISK' | 'ALERT_EMERGENCY' | 'VIBRATION_ON' | 'VIBRATION_OFF' | 'BUZZER_ON' | 'BUZZER_OFF'
   */
  public async sendAlertCommand(command: string): Promise<boolean> {
    if (!this.isConnected) return false;

    if (this.isRealHardware && this.txCharacteristic) {
      try {
        const encoder = new TextEncoder();
        await this.txCharacteristic.writeValue(encoder.encode(command + '\n'));
        return true;
      } catch (err) {
        console.error('Failed to write to ESP32 BLE TX characteristic:', err);
        return false;
      }
    }
    return true;
  }

  private handleIncomingNotification(event: any) {
    const value = event.target.value;
    const decoder = new TextDecoder('utf-8');
    const str = decoder.decode(value);
    // Parse IMU format: "ax,ay,az,gx,gy,gz,bat"
    try {
      const parts = str.trim().split(',');
      if (parts.length >= 6) {
        const ax = parseFloat(parts[0]) || 0;
        const ay = parseFloat(parts[1]) || 0;
        const az = parseFloat(parts[2]) || 1.0;
        const gx = parseFloat(parts[3]) || 0;
        const gy = parseFloat(parts[4]) || 0;
        const gz = parseFloat(parts[5]) || 0;
        const batteryPct = parts[6] ? parseInt(parts[6], 10) : 85;

        // Kinematics Pitch/Roll
        const pitch = Math.round(Math.atan2(-ax, Math.sqrt(ay * ay + az * az)) * (180 / Math.PI));
        const roll = Math.round(Math.atan2(ay, az) * (180 / Math.PI));

        // Nod Jerk detection from gyro Y and accel pitch
        const isNodJerk = gy > 80 || gy < -80 || Math.abs(ax) > 1.4;
        if (isNodJerk) {
          this.nodCounter++;
        }

        const packet: BlePacket = {
          ax,
          ay,
          az,
          gx,
          gy,
          gz,
          pitch,
          roll,
          nodJerk: isNodJerk,
          nodCount: this.nodCounter,
          batteryPct,
          rssi: -58,
          vibrating: parts[7] === '1',
          buzzerActive: parts[8] === '1',
          timestamp: Date.now(),
        };
        this.dataListeners.forEach((cb) => cb(packet));
      }
    } catch {
      // Ignore packet parse failure
    }
  }

  private onDisconnected() {
    this.isConnected = false;
    this.isRealHardware = false;
    this.notifyConnectionState(false);
  }

  private notifyConnectionState(connected: boolean) {
    this.connectionListeners.forEach((cb) => cb(connected));
  }
}

export const esp32BleBridge = new Esp32BleBridge();
