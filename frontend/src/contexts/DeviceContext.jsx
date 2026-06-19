import { createContext, useContext, useState, useCallback } from 'react';
import { devicesApi } from '../api/client';

const DeviceContext = createContext(null);

export function DeviceProvider({ children }) {
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceIdState] = useState(
    () => localStorage.getItem('selectedDeviceId') || null
  );

  const setSelectedDeviceId = useCallback((id) => {
    setSelectedDeviceIdState(id);
    if (id) localStorage.setItem('selectedDeviceId', id);
    else localStorage.removeItem('selectedDeviceId');
  }, []);

  const loadDevices = useCallback(async () => {
    try {
      const res = await devicesApi.list();
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      const list = result.data;
      setDevices(list);

      // Auto-select device
      const saved = localStorage.getItem('selectedDeviceId');
      const activeDevices = list.filter((d) => d.status === 'active');

      if (saved && list.find((d) => d.deviceId === saved)) {
        setSelectedDeviceIdState(saved);
      } else if (activeDevices.length > 0) {
        setSelectedDeviceId(activeDevices[0].deviceId);
      }

      return list;
    } catch (err) {
      console.error('Error loading devices:', err);
      return [];
    }
  }, [setSelectedDeviceId]);

  return (
    <DeviceContext.Provider
      value={{ devices, selectedDeviceId, setSelectedDeviceId, loadDevices }}
    >
      {children}
    </DeviceContext.Provider>
  );
}

export const useDevice = () => useContext(DeviceContext);
