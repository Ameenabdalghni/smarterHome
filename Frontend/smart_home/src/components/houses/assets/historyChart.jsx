import React, { useMemo, useState } from 'react'
import ReactECharts from 'echarts-for-react'
import dayjs from 'dayjs'

const HistoryChart = ({ history }) => {
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')

  const filteredHistory = useMemo(() => {
    if (!fromDate && !toDate) return history

    return history.filter((item) => {
      const itemDate = dayjs(item.date)
      const isAfterFrom = fromDate ? itemDate.isAfter(dayjs(fromDate).subtract(1, 'minute')) : true
      const isBeforeTo = toDate ? itemDate.isBefore(dayjs(toDate).add(1, 'minute')) : true
      return isAfterFrom && isBeforeTo
    })
  }, [history, fromDate, toDate])



  const grouped = filteredHistory.reduce((acc, item) => {
    const date = dayjs(item.date).format('YYYY-MM-DD')
    if (!acc[date]) {
      acc[date] = { total_devices: 0, total_usage: 0, total_kw: 0 }
    }
    acc[date].total_devices += item.total_devices
    acc[date].total_usage += item.total_usage
    acc[date].total_kw += item.total_kw
    return acc
  }, {})

  const dates = Object.keys(grouped).sort()
  const totalDevices = dates.map((date) => grouped[date].total_devices)
  const totalUsage = dates.map((date) => grouped[date].total_usage)
  const totalKw = dates.map((date) => grouped[date].total_kw)

  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['Total Devices', 'Total Usage', 'Total kW'] },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value' },
    series: [
      { name: 'Total Devices', type: 'line', data: totalDevices },
      { name: 'Total Usage', type: 'line', data: totalUsage },
      { name: 'Total kW', type: 'line', data: totalKw }
    ]
  }

  return (
    <div className='chartView'>
      <div className="flexHead">
        <h6>House Usage History</h6>
        <div className="filters" >
          <div className="filterInput">
            <label>From:</label>
            <input
              type="datetime-local"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>
          <div className="filterInput">
            <label>To:</label>
            <input
              type="datetime-local"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
        </div>
      </div>
      <ReactECharts option={option} />
    </div>
  )
}

export default HistoryChart
