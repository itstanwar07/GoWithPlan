import { useState, useEffect } from 'react';
import { format } from 'date-fns';

export const useClock = () => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return {
    time: format(now, 'HH:mm'),
    seconds: format(now, 'ss'),
    date: format(now, 'EEEE, MMMM d, yyyy'),
    shortDate: format(now, 'MMM d'),
    day: format(now, 'EEEE'),
    hour: now.getHours(),
    now,
  };
};
