import { useEffect, useMemo, useState } from 'react';

export function useScanCooldown(seconds: number) {
  const [until, setUntil] = useState<number>(0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, []);

  const remainingMs = useMemo(() => Math.max(0, until - now), [now, until]);
  const remaining = Math.ceil(remainingMs / 1000);
  const active = remainingMs > 0;

  const trigger = () => {
    setUntil(Date.now() + seconds * 1000);
  };

  return { active, remaining, trigger };
}
