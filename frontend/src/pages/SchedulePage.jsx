import { useState, useEffect, useCallback } from 'react';
import { useDevice } from '../contexts/DeviceContext';
import { schedulesApi } from '../api/client';
import AddScheduleModal from '../components/modals/AddScheduleModal';
import EditScheduleModal from '../components/modals/EditScheduleModal';

const DAY_LABELS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export default function SchedulePage() {
  const { selectedDeviceId } = useDevice();
  const [schedules, setSchedules] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);

  const loadSchedules = useCallback(async () => {
    if (!selectedDeviceId) return;
    try {
      const res = await schedulesApi.list(selectedDeviceId);
      const data = await res.json();
      setSchedules(data.data || []);
    } catch (err) {
      console.error('Lỗi tải lịch:', err);
    }
  }, [selectedDeviceId]);

  useEffect(() => {
    loadSchedules();
  }, [loadSchedules]);

  const toggleSchedule = async (id, enabled) => {
    try {
      await schedulesApi.update(id, { enabled: enabled ? 1 : 0 });
      setSchedules((prev) =>
        prev.map((s) => (s._id === id ? { ...s, enabled: enabled ? 1 : 0 } : s))
      );
    } catch (err) {
      console.error('Lỗi cập nhật lịch:', err);
    }
  };

  return (
    <div>
      <h3 className="view-title">Quản Lý Lịch Tưới</h3>
      <div className="schedule-section">
        <button className="btn-add-new-schedule" onClick={() => setShowAddModal(true)}>
          <i className="fa-solid fa-plus" /> Thêm Lịch Tưới Mới
        </button>
        <div className="schedule-list-card">
          <h4>Danh Sách Lịch Tưới</h4>
          <div className="schedule-list">
            {schedules.length === 0 ? (
              <p style={{ color: '#666', fontStyle: 'italic' }}>Chưa có lịch tưới nào</p>
            ) : (
              schedules.map((schedule) => {
                const days = Array.isArray(schedule.days) ? schedule.days : [];
                return (
                  <div
                    key={schedule._id}
                    className="schedule-item"
                    onClick={() => setEditingSchedule(schedule)}
                  >
                    <div className="schedule-header">
                      <div className="schedule-time-icon">
                        <i className="fa-solid fa-clock" />
                        <span className="schedule-time">{schedule.time}</span>
                        <span style={{ fontSize: 12, color: '#666', marginLeft: 8 }}>
                          ({schedule.duration || 60}p)
                        </span>
                      </div>
                      <label
                        className="schedule-toggle"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={!!schedule.enabled}
                          onChange={(e) => toggleSchedule(schedule._id, e.target.checked)}
                        />
                        <span className="toggle-slider" />
                      </label>
                    </div>
                    <div className="schedule-days">
                      {DAY_LABELS.map((label, index) => (
                        <span
                          key={index}
                          className={`schedule-day${days.includes(index) ? ' active' : ''}`}
                        >
                          {label}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {showAddModal && (
        <AddScheduleModal
          deviceId={selectedDeviceId}
          onClose={() => setShowAddModal(false)}
          onSaved={() => { setShowAddModal(false); loadSchedules(); }}
        />
      )}

      {editingSchedule && (
        <EditScheduleModal
          schedule={editingSchedule}
          onClose={() => setEditingSchedule(null)}
          onSaved={() => { setEditingSchedule(null); loadSchedules(); }}
          onDeleted={() => { setEditingSchedule(null); loadSchedules(); }}
        />
      )}
    </div>
  );
}
