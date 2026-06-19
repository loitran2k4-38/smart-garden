import { useState, useEffect } from 'react';
import { devicesApi, authApi } from '../../api/client';

export default function DeviceManagementModal({ deviceId, onClose }) {
  const [device, setDevice] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');

  const loadData = async () => {
    try {
      const [devRes, usersRes] = await Promise.all([
        devicesApi.get(deviceId),
        authApi.getUsers(),
      ]);
      const devResult = await devRes.json();
      const usersResult = await usersRes.json();
      setDevice(devResult.data);
      setAllUsers(usersResult.users || []);
    } catch (err) {
      console.error('Error loading device permissions:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, [deviceId]);

  const handleShare = async () => {
    if (!selectedUserId) { alert('Vui lòng chọn người dùng!'); return; }
    try {
      const res = await devicesApi.share(deviceId, [selectedUserId]);
      if (!res.ok) throw new Error((await res.json()).error);
      alert('Đã chia sẻ thiết bị thành công!');
      setSelectedUserId('');
      loadData();
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  };

  const handleRemove = async (userId) => {
    if (!window.confirm('Bạn có chắc muốn xóa quyền truy cập?')) return;
    try {
      const res = await devicesApi.removeShare(deviceId, userId);
      if (!res.ok) throw new Error((await res.json()).error);
      alert('Đã xóa quyền truy cập!');
      loadData();
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  };

  const sharedUserIds = device?.sharedWith?.map((u) => u._id) || [];
  const availableUsers = allUsers.filter(
    (u) => !sharedUserIds.includes(u._id) && u._id !== device?.owner
  );

  return (
    <div
      className="modal"
      style={{ display: 'flex' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-content" style={{ maxWidth: 800 }}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <h2 style={{ marginBottom: 10 }}>
          <i className="fa-solid fa-shield-halved" /> Quản Lý Phân Quyền Thiết Bị
        </h2>

        <div style={{ marginBottom: 20, padding: 15, background: '#f0f9ff', borderRadius: 10, borderLeft: '4px solid #3b82f6' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <i className="fa-solid fa-microchip" style={{ fontSize: 24, color: '#3b82f6' }} />
            <div>
              <div style={{ fontSize: 12, color: '#666', marginBottom: 2 }}>Thiết bị:</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#1a1a2e' }}>
                {device?.name || device?.deviceId || '--'}
              </div>
            </div>
          </div>
        </div>

        <h3 style={{ marginBottom: 15 }}>Người dùng có quyền truy cập:</h3>
        <div style={{ marginBottom: 20 }}>
          {device?.sharedWith?.length > 0 ? (
            device.sharedWith.map((user) => (
              <div
                key={user._id}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10, background: '#f5f5f5', borderRadius: 5, marginBottom: 10 }}
              >
                <div>
                  <strong>{user.username}</strong> ({user.email})
                </div>
                <button
                  onClick={() => handleRemove(user._id)}
                  style={{ padding: '5px 10px', background: '#f44336', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
                >
                  <i className="fa-solid fa-trash" /> Xóa
                </button>
              </div>
            ))
          ) : (
            <p style={{ color: '#999' }}>Chưa có ai được chia sẻ thiết bị này</p>
          )}
        </div>

        <hr style={{ margin: '20px 0', border: 'none', borderTop: '1px solid #eee' }} />

        <h3 style={{ marginBottom: 15 }}>Thêm người dùng mới:</h3>
        <div style={{ display: 'flex', gap: 10, marginBottom: 15 }}>
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            style={{ flex: 1, padding: 10, borderRadius: 5, border: '1px solid #ddd' }}
          >
            <option value="">-- Chọn người dùng --</option>
            {availableUsers.map((user) => (
              <option key={user._id} value={user._id}>
                {user.username} ({user.role})
              </option>
            ))}
          </select>
          <button onClick={handleShare} className="modal-save-btn" style={{ margin: 0 }}>
            <i className="fa-solid fa-user-plus" /> Thêm
          </button>
        </div>
      </div>
    </div>
  );
}
