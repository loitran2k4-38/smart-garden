import { useState, useEffect, useCallback } from 'react';
import { useDevice } from '../contexts/DeviceContext';
import { dataApi } from '../api/client';

export default function StatsPage() {
  const { selectedDeviceId } = useDevice();
  const [period, setPeriod] = useState('day');
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);

  const loadStats = useCallback(async (p) => {
    if (!selectedDeviceId) return;
    try {
      const res = await dataApi.pumpStats(selectedDeviceId, p);
      const data = await res.json();
      setStats(data.data);
    } catch {}
  }, [selectedDeviceId]);

  const loadHistory = useCallback(async () => {
    if (!selectedDeviceId) return;
    try {
      const res = await dataApi.pumpHistory(selectedDeviceId);
      const data = await res.json();
      setHistory(data.data || []);
    } catch {}
  }, [selectedDeviceId]);

  useEffect(() => {
    loadStats(period);
    loadHistory();
  }, [period, selectedDeviceId, loadStats, loadHistory]);

  const formatTime = (ts) =>
    new Date(ts).toLocaleString('vi-VN', {
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
    });

  return (
    <div>
      <h3 className="view-title">Thống Kê Hoạt Động Bơm</h3>
      <div className="stats-section">
        <div className="stats-period">
          {[['day', 'Hôm nay'], ['week', 'Tuần này'], ['month', 'Tháng này']].map(([p, label]) => (
            <button
              key={p}
              className={`btn-period${period === p ? ' active' : ''}`}
              onClick={() => setPeriod(p)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Tổng lần bật/tắt</div>
            <div className="stat-value">{stats?.total_switches ?? '--'}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Lần bật (ON)</div>
            <div className="stat-value" style={{ color: '#2e7d32' }}>{stats?.on_count ?? '--'}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Lần tắt (OFF)</div>
            <div className="stat-value" style={{ color: '#c62828' }}>{stats?.off_count ?? '--'}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Tự động</div>
            <div className="stat-value" style={{ color: '#0277bd' }}>{stats?.auto_count ?? '--'}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Thủ công</div>
            <div className="stat-value" style={{ color: '#f57c00' }}>{stats?.manual_count ?? '--'}</div>
          </div>
        </div>
      </div>

      <div className="history-section">
        <h4 className="history-title">Lịch Sử Bật/Tắt Bơm</h4>
        <div className="history-wrapper">
          <table className="history-table">
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Hành động</th>
                <th>Chế độ</th>
              </tr>
            </thead>
            <tbody>
              {history.map((row, i) => (
                <tr key={i}>
                  <td style={{ color: '#666' }}>{formatTime(row.timestamp)}</td>
                  <td style={{ fontWeight: 'bold', color: row.action === 'ON' ? '#2e7d32' : '#c62828' }}>
                    {row.action === 'ON' ? 'BẬT' : 'TẮT'}
                  </td>
                  <td style={{ color: row.mode === 'AUTO' ? '#0277bd' : '#f57c00', fontWeight: 600 }}>
                    {row.mode === 'AUTO' ? 'Tự động' : 'Thủ công'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
