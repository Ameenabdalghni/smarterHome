'use client';

import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import { LuClock } from 'react-icons/lu';

dayjs.extend(duration);

export default function UptimeTimer({ lastTurnOn }) {
  const [uptime, setUptime] = useState('');

  useEffect(() => {
    const updateUptime = () => {
      const now = dayjs();
      const start = dayjs(lastTurnOn);
      const diff = dayjs.duration(now.diff(start));

      const formatted = `${Math.floor(diff.asHours())}h ${diff.minutes()}m ${diff.seconds()}s`;
      setUptime(formatted);
    };

    updateUptime();
    const interval = setInterval(updateUptime, 1000);

    return () => clearInterval(interval);
  }, [lastTurnOn]);

  return <p className='uptime'><LuClock /> {uptime}</p>;
}
