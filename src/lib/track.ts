import { supabase } from "@/integrations/supabase/client";

const KEY = "visitor_id";
function getVisitorId() {
  try {
    let v = localStorage.getItem(KEY);
    if (!v) {
      v = crypto.randomUUID();
      localStorage.setItem(KEY, v);
    }
    return v;
  } catch {
    return "anon";
  }
}

let tracked = false;
export function trackView() {
  if (tracked) return;
  tracked = true;
  void supabase.functions
    .invoke("track-view", { body: { visitorId: getVisitorId() } })
    .catch((e) => console.warn("track-view failed", e));
}
