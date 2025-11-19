//
// Utility: debounce - returns a debounced version of the function.
//
import { useRef, useEffect } from "react";

// PUBLIC_INTERFACE
export function useDebouncedCallback(callback, delay, deps = []) {
  /**
   * React hook: returns a stable debounced callback function.
   * callback: function to debounce
   * delay: debounce timeout in ms
   * deps: dependencies that re-create the callback
   */
  const timeout = useRef();

  function debounced(...args) {
    if (timeout.current) clearTimeout(timeout.current);
    timeout.current = setTimeout(() => {
      callback(...args);
    }, delay);
  }

  // Cleanup on unmount or deps change
  useEffect(() => () => clearTimeout(timeout.current), deps);

  return debounced;
}
