// useCountUp.js - our own hook: a number counts up to its new value (dashboard animation)
import { useEffect, useRef, useState } from "react";

export function useCountUp(target, duration = 700) {
  const [value, setValue] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    const start = performance.now();
    const first = from.current;
    let frame;

    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      const next = Math.round(first + (target - first) * (1 - Math.pow(1 - progress, 3))); // slows at the end
      from.current = next;
      setValue(next);
      if (progress < 1) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}
