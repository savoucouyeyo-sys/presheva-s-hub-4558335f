import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type GeoState =
  | { status: "loading" }
  | { status: "allowed" }
  | { status: "blocked"; country: string };

const KEY = "geo_allowed_v1";

export function useGeoGate() {
  const [state, setState] = useState<GeoState>(() => {
    try {
      if (sessionStorage.getItem(KEY) === "1") return { status: "allowed" };
    } catch { /* ignore */ }
    return { status: "loading" };
  });

  useEffect(() => {
    if (state.status !== "loading") return;
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke("geo-check", { body: {} });
        if (cancelled) return;
        if (error || !data) {
          // Fail open: allow if the check itself fails.
          setState({ status: "allowed" });
          try { sessionStorage.setItem(KEY, "1"); } catch { /* ignore */ }
          return;
        }
        if (data.allowed) {
          setState({ status: "allowed" });
          try { sessionStorage.setItem(KEY, "1"); } catch { /* ignore */ }
        } else {
          setState({ status: "blocked", country: data.country ?? "UNKNOWN" });
        }
      } catch {
        if (!cancelled) setState({ status: "allowed" });
      }
    })();
    return () => { cancelled = true; };
  }, [state.status]);

  return state;
}
