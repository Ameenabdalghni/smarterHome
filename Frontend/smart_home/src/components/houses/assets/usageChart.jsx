import React, { useMemo, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import dayjs from 'dayjs';
import {
  calcUptimeInSeconds,
  calcEnergyUsedKWhNumber,
  calcTotalCostNumber,
} from './energyCalculations';

const UsageChart = ({ history, price_per_kwh = 0 }) => {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const formatDateTime = (val) => (val ? dayjs(val).format('YYYY-MM-DDTHH:mm') : '');

  const enhancedData = useMemo(() => {
    return history
      .filter((device) => {
        const snapTime = dayjs(device.snapshot_at);
        const afterFrom = fromDate ? snapTime.isAfter(dayjs(fromDate).subtract(1, 'minute')) : true;
        const beforeTo = toDate ? snapTime.isBefore(dayjs(toDate).add(1, 'minute')) : true;
        return afterFrom && beforeTo;
      })
      .map((device) => {
        const kw = device.kw || 0;
        const energyUsedKWh = calcEnergyUsedKWhNumber(kw, device.last_turn_on);
        const totalCost = calcTotalCostNumber(energyUsedKWh, price_per_kwh);

        return {
          ...device,
          total_up_seconds: calcUptimeInSeconds(device.last_turn_on),
          energyUsedKWh,
          totalCost,
          time: dayjs(device.snapshot_at).format('YYYY-MM-DD HH:mm'),
        };
      });
  }, [history, fromDate, toDate]);

  const option = useMemo(() => ({
    title: {
      text: 'Energy Usage and Cost',
      left: 'center',
      show: false,
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params) => {
        const p1 = params.find((p) => p.seriesName === 'Energy Used (kWh)');
        const p2 = params.find((p) => p.seriesName === 'Total Cost');
        return `${p1.axisValue}<br/>Energy: ${p1.data.toFixed(2)} kWh<br/>Cost: $${p2.data.toFixed(2)}`;
      },
    },
    legend: {
      data: ['Energy Used (kWh)', 'Total Cost'],
      top: 30,
    },
    xAxis: {
      type: 'category',
      data: enhancedData.map((d) => d.time),
      axisLabel: { rotate: 45 },
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: 'Energy Used (kWh)',
        type: 'line',
        data: enhancedData.map((d) => d.energyUsedKWh),
        smooth: true,
        lineStyle: { color: '#00b894' },
        itemStyle: { color: '#00b894' },
      },
      {
        name: 'Total Cost',
        type: 'line',
        data: enhancedData.map((d) => d.totalCost),
        smooth: true,
        lineStyle: { color: '#fdcb6e' },
        itemStyle: { color: '#fdcb6e' },
      },
    ],
    grid: {
      left: '5%',
      right: '5%',
      bottom: '15%',
      containLabel: true,
    },
  }), [enhancedData]);

  return (
    <div>
      {/* Filters UI */}
      <div className="filters" style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
        <div className="filterInput">
          <label>From:</label>
          <input
            type="datetime-local"
            value={formatDateTime(fromDate)}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>
        <div className="filterInput">
          <label>To:</label>
          <input
            type="datetime-local"
            value={formatDateTime(toDate)}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>
      </div>

      {/* Chart */}
      <ReactECharts option={option} style={{ height: 300 }} />
    </div>
  );
};

export default UsageChart;
