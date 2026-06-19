import { useState } from 'react';
import { schedulesApi } from '../../api/client';

const DAY_LABELS = [
  { day: 1, label: 'T2' }, { day: 2, label: 'T3' }, { day: 3, label: 'T4' },
  { day: 4, label: 'T5' }, { day: 5, label: 'T6' }, { day: 6, label: 'T7' },
  { day: 0, label: 'CN' },
];

export default function EditScheduleModal({ schedule, onClose, onSaved, onDeleted }) {
  const [time, setTime] = useState(schedule.time || '');
  const [duration, setDuration] = useState(schedule.duration || 60);
  const [enabled, setEnabled] = useState(!!schedule.enabled);
  const [selectedDays, setSelectedDays] = useState(
    Array.isArray(schedule.days) ? schedule.days : []
  );

  const toggleDay = (day) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const adjustDuration = (change) => {
    setDuration((v) => Math.max(1, Math.min(120, v + change)));
  };

  const handleSave = async () => {
    if (!time) { alert('Vui lòng chọn thời gian!'); return; }
    if (selectedDays.length === 0) { alert('Vui lòng chọn ít nhất một ngày!'); return; }
    try {
      await schedulesApi.update(schedule._id, {
        time, days: selectedDays, duration, enabled: enabled ? 1 : 0,
      });
      onSaved();
    } catch (err) {
      console.error('Lỗi cập nhật lịch:', err);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Xóa lịch tưới này?')) return;
    try {
      await schedulesApi.delete(schedule._id);
      onDeleted();
    } catch (err) {
      console.error('Lỗi xóa lịch:', err);
    }
  };

  return (
    <div className="modal active" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content">
        <div className="modal-header">
          <button className="modal-back" onClick={onClose}>
            <i className="fa-solid fa-arrow-left" />
          </button>
          <h3>Sửa hẹn giờ</h3>
          <button className="modal-delete" onClick={handleDelete}>
            <i className="fa-solid fa-trash" /> Xóa
          </button>
        </div>

        <div className="modal-body">
          <div className="modal-section">
            <label>CHỌN THỜI GIAN</label>
            <div className="time-picker">
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
          </div>

          <div className="modal-section">
            <label>THỜI LƯỢNG TƯỚI</label>
            <div className="duration-picker">
              <button type="button" className="duration-btn" onClick={() => adjustDuration(-5)}>−</button>
              <div className="duration-display">
                <input
                  type="number"
                  className="duration-value"
                  value={duration}
                  min={1} max={120}
                  onChange={(e) => {
                    const v = parseInt(e.target.value);
                    if (!isNaN(v)) setDuration(Math.max(1, Math.min(120, v)));
                  }}
                />
                <div className="duration-unit">phút</div>
              </div>
              <button type="button" className="duration-btn" onClick={() => adjustDuration(5)}>+</button>
            </div>
          </div>

          <div className="modal-section">
            <div className="modal-row">
              <label>HÀNH ĐỘNG</label>
              <label className="modal-toggle">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => setEnabled(e.target.checked)}
                />
                <span className="modal-toggle-slider" />
                <span className="modal-toggle-label">{enabled ? 'BẬT' : 'TẮT'}</span>
              </label>
            </div>
          </div>

          <div className="modal-section">
            <label>CHỌN NGÀY TRONG TUẦN</label>
            <div className="modal-days">
              {DAY_LABELS.map(({ day, label }) => (
                <button
                  key={day}
                  className={`modal-day-btn${selectedDays.includes(day) ? ' active' : ''}`}
                  onClick={() => toggleDay(day)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button className="modal-save-btn" onClick={handleSave}>
          Lưu hẹn giờ
        </button>
      </div>
    </div>
  );
}
