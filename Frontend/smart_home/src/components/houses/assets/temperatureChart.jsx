'use client';
import React, { useState, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import dayjs from 'dayjs';

const TemperatureChart = ({ data }) => {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const filteredData = useMemo(() => {
    if (!fromDate && !toDate) return data;

    return data.filter(item => {
      const itemDate = dayjs(item.snapshot_at);
      const afterFrom = fromDate ? itemDate.isAfter(dayjs(fromDate).subtract(1, 'minute')) : true;
      const beforeTo = toDate ? itemDate.isBefore(dayjs(toDate).add(1, 'minute')) : true;
      return afterFrom && beforeTo;
    });
  }, [data, fromDate, toDate]);

  const chartData = filteredData.map(item => ({
    time: dayjs(item.snapshot_at).format('YYYY-MM-DD'),
    temperature: item.temperature,
  }));

  const option = useMemo(() => ({
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>Temperature: {c}°C',
    },
    xAxis: {
      type: 'category',
      data: chartData.map(d => d.time),
      boundaryGap: false,
      axisLabel: { rotate: 45 },
    },
    yAxis: {
      type: 'value',
      name: '°C',
    },
    series: [
      {
        data: chartData.map(d => d.temperature),
        type: 'line',
        smooth: true,
        lineStyle: {
          color: '#64ab75',
          width: 2,
        },
        itemStyle: { color: '#64ab75' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: '#64ab7599' },
              { offset: 1, color: '#8ec09a20' },
            ],
          },
        },
      },
    ],
    grid: {
      left: '5%',
      right: '5%',
      bottom: '15%',
      containLabel: true,
    },
  }), [chartData]);


  return (
    <>
      <div className='flexHead mb-2 pt-2'>
        <div className='filters'>
          <div className="filterInput">
            <label>From</label>
            <input
              type="datetime-local"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>
          <div className="filterInput">
            <label>To</label>
            <input
              type="datetime-local"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
        </div>
      </div>
      <ReactECharts option={option} style={{ height: 300 }} />
    </>

  );
};

export default TemperatureChart;
