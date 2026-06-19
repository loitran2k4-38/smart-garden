import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useDevice } from '../contexts/DeviceContext';
import { devicesApi } from '../api/client';
import DeviceManagementModal from '../components/modals/DeviceManagementModal';

export default function DevicesPage() {
  const { currentUser } = useAuth();
  const { loadDevices, selectedDeviceId, setSelectedDeviceId } = useDevice();
  const [devices, setDevices] = useState([]);
  const [managingDeviceId, setManagingDeviceId] = useState(null);

  const fetchDevices = useCallback(async () => {
    const list = await loadDevices();
    setDevices(list);
  }, [loadDevices]);

  useEffect(() => {
    fetchDevices();
  }, [fetchDevices]);

  const online = devices.filter((d) => d.isOnline).length;
  const offline = devices.filter((d) => !d.isOnline && d.status === 'active').length;
  const pending = devices.filter((d) => d.status === 'pending').length;

  const approveDevice = async (deviceId) => {
    if (!window.confirm(`Bạn có chắc muốn duyệt thiết bị ${deviceId}?`)) return;
    try {
      const res = await devicesApi.approve(deviceId);
      if (!res.ok) throw new Error((await res.json()).error);
      alert('Duyệt thiết bị thành công!');
      fetchDevices();
    } catch (err) {
      alert(err.message);
    }
  };

  const deleteDevice = async (deviceId) => {
    if (!window.confirm(`Bạn có chắc muốn xóa thiết bị ${deviceId}? Tất cả dữ liệu sẽ bị mất!`)) return;
    try {
      const res = await devicesApi.delete(deviceId);
      if (!res.ok) throw new Error((await res.json()).error);
      alert('Xóa thiết bị thành công!');
      if (selectedDeviceId === deviceId) setSelectedDeviceId(null);
      fetchDevices();
    } catch (err) {
      alert(err.message);
    }
  };

  const editDevice = async (deviceId) => {
    const newName = window.prompt('Nhập tên mới cho thiết bị:');
    if (!newName) return;
    try {
      const res = await devicesApi.update(deviceId, { name: newName });
      const result = await res.json();
      if (result.success) {
        alert('Cập nhật thành công!');
        fetchDevices();
      } else {
        throw new Error(result.error || 'Cập nhật thất bại');
      }
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  };

  return (
    <div>
      <h3 className="view-title">Quản Lý Thiết Bị IoT</h3>
      <div className="devices-section">
        <div className="devices-stats">
          <div className="device-stat-card">
            <i className="fa-solid fa-microchip" />
            <div className="stat-info">
              <div className="stat-label">Tổng thiết bị</div>
              <div className="stat-value">{devices.length}</div>
            </div>
          </div>
          <div className="device-stat-card online">
            <i className="fa-solid fa-circle-check" />
            <div className="stat-info">
              <div className="stat-label">Online</div>
              <div className="stat-value">{online}</div>
            </div>
          </div>
          <div className="device-stat-card offline">
            <i className="fa-solid fa-circle-xmark" />
            <div className="stat-info">
              <div className="stat-label">Offline</div>
              <div className="stat-value">{offline}</div>
            </div>
          </div>
          <div className="device-stat-card pending">
            <i className="fa-solid fa-clock" />
            <div className="stat-info">
              <div className="stat-label">Chờ duyệt</div>
              <div className="stat-value">{pending}</div>
            </div>
          </div>
        </div>

        <div className="devices-list-card">
          <h4>Danh Sách Thiết Bị</h4>
          <div className="devices-list">
            {devices.length === 0 && (
              <p style={{ color: '#666', fontStyle: 'italic' }}>Đang tải...</p>
            )}
            {devices.map((device) => {
              const statusClass = device.status === 'pending' ? 'pending' : device.isOnline ? 'online' : 'offline';
              const statusText = device.status === 'pending' ? 'Chờ duyệt' : device.isOnline ? 'Hoạt động' : 'Offline';
              return (
                <div key={device.deviceId} className="device-item">
                  <div className="device-header">
                    <div className="device-name">
                      <i className="fa-solid fa-microchip" /> {device.name}
                    </div>
                    <span className={`device-status ${statusClass}`}>
                      <i className="fa-solid fa-circle" /> {statusText}
                    </span>
                  </div>
                  <div className="device-info">
                    <div><strong>ID:</strong> {device.deviceId}</div>
                    <div><strong>Chủ sở hữu:</strong> {device.owner?.username || 'N/A'}</div>
                    {device.lastSeen && (
                      <div>
                        <strong>Lần cuối:</strong>{' '}
                        {new Date(device.lastSeen).toLocaleString('vi-VN')}
                      </div>
                    )}
                  </div>
                  {currentUser?.role === 'admin' && (
                    <div className="device-actions">
                      {device.status === 'pending' ? (
                        <>
                          <button className="btn-device-action btn-approve" onClick={() => approveDevice(device.deviceId)}>
                            <i className="fa-solid fa-check" /> Duyệt
                          </button>
                          <button className="btn-device-action btn-delete" onClick={() => deleteDevice(device.deviceId)}>
                            <i className="fa-solid fa-trash" /> Xóa
                          </button>
                        </>
                      ) : (
                        <>
                          <button className="btn-device-action btn-edit" onClick={() => editDevice(device.deviceId)}>
                            <i className="fa-solid fa-edit" /> Sửa
                          </button>
                          <button className="btn-device-action btn-approve" onClick={() => setManagingDeviceId(device.deviceId)}>
                            <i className="fa-solid fa-users-gear" /> Quản lý
                          </button>
                          <button className="btn-device-action btn-delete" onClick={() => deleteDevice(device.deviceId)}>
                            <i className="fa-solid fa-trash" /> Xóa
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {managingDeviceId && (
        <DeviceManagementModal
          deviceId={managingDeviceId}
          onClose={() => setManagingDeviceId(null)}
        />
      )}
    </div>
  );
}
