/**
 * Returns `value`, but only after it has stopped changing for `delayMs`.
 * Used for the search box so we don't call the API on every keystroke.
 */
import { useEffect, useState } from 'react';

export function useDebouncedValue(value, delayMs = 350) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delayMs);
    return () => clearTimeout(timer); // restart the timer if value changes again
  }, [value, delayMs]);

  return debouncedValue;
}
