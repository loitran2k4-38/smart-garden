import { useState, useEffect, useCallback } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useDevice } from '../contexts/DeviceContext';
import { dataApi } from '../api/client';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function ChartPage() {
  const { selectedDeviceId } = useDevice();
  const [period, setPeriod] = useState('day');
  const [chartData, setChartData] = useState(null);

  const loadChartData = useCallback(async (p) => {
    if (!selectedDeviceId) return;
    try {
      const res = await dataApi.chartData(selectedDeviceId, p);
      const data = await res.json();
      const rows = data.data || [];

      const labels = rows.map((r) => {
        const date = new Date(r.timestamp);
        if (p === 'month')
          return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
        if (p === 'week')
          return date.toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit' }) + 'h';
        return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      });

      const safe = (v) => { const n = parseFloat(v); return isNaN(n) ? null : n; };

      setChartData({
        labels,
        datasets: [
          {
            label: 'Nhiệt độ',
            data: rows.map((r) => safe(r.temp)),
            borderColor: '#e53935',
            backgroundColor: 'rgba(229,57,53,0.1)',
            tension: 0.4,
            pointRadius: 0,
            borderWidth: 2,
            yAxisID: 'y',
            spanGaps: true,
          },
          {
            label: 'Độ ẩm không khí',
            data: rows.map((r) => safe(r.hum)),
            borderColor: '#039be5',
            backgroundColor: 'rgba(3,155,229,0.1)',
            tension: 0.4,
            pointRadius: 0,
            borderWidth: 2,
            yAxisID: 'y1',
            spanGaps: true,
          },
          {
            label: 'Độ ẩm đất',
            data: rows.map((r) => safe(r.soil)),
            borderColor: '#43a047',
            backgroundColor: 'rgba(67,160,71,0.1)',
            tension: 0.4,
            pointRadius: 0,
            borderWidth: 2,
            yAxisID: 'y1',
            spanGaps: true,
          },
        ],
      });
    } catch (err) {
      console.error('Lỗi tải biểu đồ:', err);
    }
  }, [selectedDeviceId]);

  useEffect(() => {
    loadChartData(period);
  }, [period, loadChartData]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          boxWidth: 15, boxHeight: 8, padding: 5,
          font: { size: 9, weight: '600' },
          usePointStyle: true, pointStyle: 'rectRounded',
        },
      },
    },
    scales: {
      x: {
        ticks: { font: { size: 8 }, maxRotation: 45, minRotation: 45, padding: 2 },
        grid: { display: false },
      },
      y: {
        type: 'linear', display: true, position: 'left',
        ticks: { color: '#e53935', font: { size: 9, weight: 'bold' }, padding: 2 },
        grid: { color: 'rgba(0,0,0,0.05)' },
      },
      y1: {
        type: 'linear', display: true, position: 'right', min: 0,
        ticks: { color: '#039be5', font: { size: 9, weight: 'bold' }, padding: 2 },
        grid: { drawOnChartArea: false },
      },
    },
  };

  return (
    <div>
      <h3 className="view-title">Biểu Đồ Nhiệt Độ, Độ Ẩm &amp; Độ Ẩm Đất</h3>
      <div className="chart-controls">
        {[['day', 'Hôm nay'], ['week', 'Tuần này'], ['month', 'Tháng này']].map(([p, label]) => (
          <button
            key={p}
            className={`btn-chart-period${period === p ? ' active' : ''}`}
            onClick={() => setPeriod(p)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="chart-wrapper">
        {chartData ? <Line data={chartData} options={options} /> : (
          <p style={{ textAlign: 'center', color: '#666', paddingTop: 40 }}>
            {selectedDeviceId ? 'Đang tải dữ liệu...' : 'Vui lòng chọn thiết bị'}
          </p>
        )}
      </div>
    </div>
  );
}
