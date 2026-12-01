import { useEffect, useRef, useState } from 'react';

export function useHudVisibility() {
  const heroNavRef = useRef<HTMLElement>(null);
  const [showHud, setShowHud] = useState(false);

  useEffect(() => {
    const heroNav = heroNavRef.current;
    if (!heroNav) return;

    const observer = new IntersectionObserver(([entry]) =>
      setShowHud(!entry.isIntersecting),
    );
    observer.observe(heroNav);
    return () => observer.disconnect();
  }, []);

  return { heroNavRef, showHud };
}
