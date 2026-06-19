import { useState, useEffect, useCallback, useRef } from 'react';
import { useDevice } from '../contexts/DeviceContext';
import { useSocket } from '../contexts/SocketContext';
import { dashboardApi } from '../api/client';

export default function DashboardPage() {
  const { selectedDeviceId } = useDevice();
  const { emit, on, off, connected } = useSocket();

  const [sensorData, setSensorData] = useState({ temp: null, hum: null, soil: null, pump: null, mode: 'AUTO' });
  const [threshold, setThreshold] = useState({ start: 40, stop: 45 });
  const [thresholdInput, setThresholdInput] = useState({ start: 40, stop: 45 });
  const [thresholdMsg, setThresholdMsg] = useState('');
  const pumpTimeoutRef = useRef(null);

  const loadData = useCallback(async () => {
    if (!selectedDeviceId) return;
    try {
      const res = await dashboardApi.currentData(selectedDeviceId);
      const result = await res.json();
      const d = result.data;
      setSensorData((prev) => ({
        temp: d.temp ?? prev.temp,
        hum: d.hum ?? prev.hum,
        soil: d.soil ?? prev.soil,
        pump: d.pump ?? prev.pump,
        mode: d.mode ?? prev.mode,
      }));
    } catch {}
  }, [selectedDeviceId]);

  const loadThreshold = useCallback(async () => {
    if (!selectedDeviceId) return;
    try {
      const res = await dashboardApi.threshold(selectedDeviceId);
      const result = await res.json();
      if (result.message === 'success') {
        setThreshold(result.data);
        setThresholdInput(result.data);
      }
    } catch {}
  }, [selectedDeviceId]);

  useEffect(() => {
    if (!selectedDeviceId) return;
    loadData();
    loadThreshold();
    const interval = setInterval(loadData, 3000);
    return () => clearInterval(interval);
  }, [selectedDeviceId, loadData, loadThreshold]);

  useEffect(() => {
    const handler = (data) => {
      const { topic, payload } = data;
      const parts = topic.split('/');
      const deviceIdFromTopic = parts[1];
      if (!selectedDeviceId || deviceIdFromTopic !== selectedDeviceId) return;

      if (topic.includes('/sensor/temp'))
        setSensorData((p) => ({ ...p, temp: payload }));
      else if (topic.includes('/sensor/hum'))
        setSensorData((p) => ({ ...p, hum: payload }));
      else if (topic.includes('/sensor/soil'))
        setSensorData((p) => ({ ...p, soil: payload }));
      else if (topic.includes('/status/pump'))
        setSensorData((p) => ({ ...p, pump: payload }));
      else if (topic.includes('/status/mode'))
        setSensorData((p) => ({ ...p, mode: payload }));
      else if (topic.includes('/threshold')) {
        const parts2 = payload.split(',');
        if (parts2.length === 2) {
          setThreshold({ start: parts2[0], stop: parts2[1] });
        }
      }
    };
    on('mqtt-message', handler);
    return () => off('mqtt-message', handler);
  }, [selectedDeviceId, on, off]);

  const sendMode = (mode) => {
    if (!connected) { alert('Chưa kết nối server!'); return; }
    if (!selectedDeviceId) { alert('Vui lòng chọn thiết bị!'); return; }
    emit('control-command', { topic: `iot/${selectedDeviceId}/command/mode`, message: mode });
    setSensorData((p) => ({ ...p, mode }));
  };

  const sendPump = (action) => {
    if (!connected) { alert('Chưa kết nối server!'); return; }
    if (!selectedDeviceId) { alert('Vui lòng chọn thiết bị!'); return; }
    if (pumpTimeoutRef.current) return;
    emit('control-command', { topic: `iot/${selectedDeviceId}/command/pump`, message: action });
    setSensorData((p) => ({ ...p, pump: action === 'ON' ? 'pending-on' : 'pending-off' }));
    pumpTimeoutRef.current = setTimeout(() => { pumpTimeoutRef.current = null; }, 800);
  };

  const handleUpdateThreshold = async () => {
    if (!selectedDeviceId) { alert('Vui lòng chọn thiết bị!'); return; }
    const { start, stop } = thresholdInput;
    if (parseInt(stop) <= parseInt(start)) {
      alert('Ngưỡng tắt phải lớn hơn ngưỡng bật!');
      return;
    }
    try {
      const res = await dashboardApi.setThreshold(selectedDeviceId, parseInt(start), parseInt(stop));
      const result = await res.json();
      if (result.message === 'success') {
        setThreshold({ start, stop });
        setThresholdMsg('✓ Đã cập nhật thành công!');
        setTimeout(() => setThresholdMsg(''), 3000);
      }
    } catch {}
  };

  const pumpLabel =
    sensorData.pump === 'ON' || sensorData.pump === 'pending-on'
      ? sensorData.pump === 'pending-on' ? 'Đang bật...' : 'ĐANG CHẠY'
      : sensorData.pump === 'OFF' || sensorData.pump === 'pending-off'
      ? sensorData.pump === 'pending-off' ? 'Đang tắt...' : 'ĐÃ TẮT'
      : 'Chưa có dữ liệu';

  const pumpColor =
    sensorData.pump === 'ON' ? '#2e7d32'
    : sensorData.pump === 'OFF' ? '#c62828'
    : '#ff9800';

  return (
    <div>
      <h3 className="view-title">Dashboard - Giám Sát Thời Gian Thực</h3>
      <div className="dashboard-grid">
        <div className="data-card">
          <div className="card-icon" style={{ color: '#e53935' }}>
            <i className="fa-solid fa-temperature-half" />
          </div>
          <div className="card-content">
            <div className="card-label">Nhiệt độ</div>
            <div className="card-value">{sensorData.temp ?? '--'} °C</div>
          </div>
        </div>
        <div className="data-card">
          <div className="card-icon" style={{ color: '#039be5' }}>
            <i className="fa-solid fa-droplet" />
          </div>
          <div className="card-content">
            <div className="card-label">Độ ẩm KK</div>
            <div className="card-value">{sensorData.hum ?? '--'} %</div>
          </div>
        </div>
        <div className="data-card">
          <div className="card-icon" style={{ color: '#43a047' }}>
            <i className="fa-solid fa-seedling" />
          </div>
          <div className="card-content">
            <div className="card-label">Độ ẩm Đất</div>
            <div className="card-value">{sensorData.soil ?? '--'} %</div>
          </div>
        </div>
        <div className="data-card">
          <div className="card-icon" style={{ color: '#546e7a' }}>
            <i className="fa-solid fa-gear" />
          </div>
          <div className="card-content">
            <div className="card-label">Trạng thái Bơm</div>
            <div className="card-value" style={{ color: pumpColor }}>{pumpLabel}</div>
          </div>
        </div>
      </div>

      <div className="control-section" style={{ marginTop: 15 }}>
        <div className="control-card">
          <h4>Chế Độ Hoạt Động</h4>
          <div className="mode-buttons">
            <button
              className={`btn-mode ${sensorData.mode === 'AUTO' ? 'active' : 'inactive'}`}
              onClick={() => sendMode('AUTO')}
            >
              <i className="fa-solid fa-wand-magic-sparkles" /> Tự Động
            </button>
            <button
              className={`btn-mode ${sensorData.mode !== 'AUTO' ? 'active' : 'inactive'}`}
              onClick={() => sendMode('MANUAL')}
            >
              <i className="fa-solid fa-hand" /> Thủ Công
            </button>
          </div>
          {sensorData.mode !== 'AUTO' && (
            <div className="manual-panel" style={{ display: 'grid' }}>
              <button className="btn-pump btn-on" onClick={() => sendPump('ON')}>
                <i className="fa-solid fa-power-off" /> BẬT
              </button>
              <button className="btn-pump btn-off" onClick={() => sendPump('OFF')}>
                <i className="fa-solid fa-power-off" /> TẮT
              </button>
            </div>
          )}
        </div>

        <div className="control-card">
          <h4>Cài Đặt Ngưỡng Tự Động</h4>
          <div className="threshold-controls">
            <div className="threshold-item">
              <label>Bật bơm khi độ ẩm đất &lt;</label>
              <input
                type="number"
                min={0} max={100}
                value={thresholdInput.start}
                onChange={(e) => setThresholdInput((p) => ({ ...p, start: e.target.value }))}
              />
              <span>%</span>
            </div>
            <div className="threshold-item">
              <label>Tắt bơm khi độ ẩm đất &gt;</label>
              <input
                type="number"
                min={0} max={100}
                value={thresholdInput.stop}
                onChange={(e) => setThresholdInput((p) => ({ ...p, stop: e.target.value }))}
              />
              <span>%</span>
            </div>
            <button className="btn-update-threshold" onClick={handleUpdateThreshold}>
              <i className="fa-solid fa-check" /> Cập Nhật Ngưỡng
            </button>
            <div className="threshold-status">
              {thresholdMsg ? (
                <small style={{ color: '#2e7d32' }}>{thresholdMsg}</small>
              ) : (
                <small>
                  Ngưỡng hiện tại: <strong>{threshold.start}-{threshold.stop}%</strong>
                </small>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
