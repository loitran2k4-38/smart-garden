import { useDevice } from '../../contexts/DeviceContext';

export default function DeviceSelector() {
  const { devices, selectedDeviceId, setSelectedDeviceId } = useDevice();
  const activeDevices = devices.filter((d) => d.status === 'active');

  return (
    <div className="device-selector">
      <label>
        <i className="fa-solid fa-microchip" /> Thiết bị:
      </label>
      <select
        value={selectedDeviceId || ''}
        onChange={(e) => setSelectedDeviceId(e.target.value || null)}
      >
        <option value="">-- Chọn thiết bị --</option>
        {activeDevices.map((device) => (
          <option key={device.deviceId} value={device.deviceId}>
            {device.name} ({device.deviceId})
          </option>
        ))}
      </select>
    </div>
  );
}
