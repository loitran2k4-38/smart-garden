import { useState, useEffect, useCallback } from 'react';
import { useDevice } from '../contexts/DeviceContext';
import { dataApi } from '../api/client';

export default function HistoryPage() {
  const { selectedDeviceId } = useDevice();
  const [history, setHistory] = useState([]);

  const loadHistory = useCallback(async () => {
    if (!selectedDeviceId) return;
    try {
      const res = await dataApi.pumpHistory(selectedDeviceId);
      const data = await res.json();
      setHistory(data.data || []);
    } catch {}
  }, [selectedDeviceId]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const formatTime = (ts) =>
    new Date(ts).toLocaleString('vi-VN', {
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
    });

  return (
    <div>
      <h3 className="view-title">Lịch Sử Bật/Tắt Bơm</h3>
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
  );
}
