// useAutoRefresh.js - our own hook: loads new data again and again, so the page stays live
import { useEffect, useRef } from "react";

export function useAutoRefresh(refresh, seconds = 5) {
  const latestRefresh = useRef(refresh);

  // always keep the newest function, because it knows the newest filters
  useEffect(() => {
    latestRefresh.current = refresh;
  });

  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) latestRefresh.current(); // rest while the tab is not visible
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [seconds]);
}
