import React, { useEffect, useState } from 'react';

const AnimatedNumber = ({ value, duration = 700 }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const safeValue = Number.isFinite(value) ? value : 0;
    const start = displayValue;
    const end = safeValue;
    const range = end - start;
    const startTime = performance.now();

    let frameId;
    const animate = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(start + range * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return <span>{displayValue}</span>;
};

export default AnimatedNumber;
