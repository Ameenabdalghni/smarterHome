import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import { LuClock } from 'react-icons/lu';

dayjs.extend(duration);

export default function UptimeTimer({ initialSec }) {
  const [elapsedSec, setElapsedSec] = useState(initialSec || 0);

  useEffect(() => {
    if (!initialSec) return;

    const interval = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [initialSec]);

  const dur = dayjs.duration(elapsedSec * 1000);
  const uptime = `${Math.floor(dur.asHours())}h ${dur.minutes()}m ${dur.seconds()}s`;

  return (
    <p className='uptime'>
      <LuClock /> {uptime}
    </p>
  );
}
