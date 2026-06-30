import { useEffect, useRef } from "react";

/**
 * Smoothly scrolls the returned ref into view whenever `trigger` changes
 * to a truthy value AFTER initial mount. Useful for guiding users to the
 * next section after they make a discrete selection (card / button click).
 *
 * Do NOT use this for sliders, text inputs, or anything that fires while typing.
 */
export function useScrollToOnChange<T extends HTMLElement = HTMLDivElement>(
  trigger: unknown,
  options: { delayMs?: number; enabled?: boolean } = {},
) {
  const { delayMs = 140, enabled = true } = options;
  const ref = useRef<T>(null);
  const firstRun = useRef(true);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (!enabled || !trigger) return;
    const id = window.setTimeout(() => {
      ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, delayMs);
    return () => window.clearTimeout(id);
  }, [trigger, enabled, delayMs]);

  return ref;
}
