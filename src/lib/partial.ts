import { supabase } from "@/integrations/supabase/client";

const APP_KEY = "onboarding_app_id";
const TRACK_KEY = "onboarding_tracking_id";

// Generate or reuse application ID from sessionStorage so partial + final share the same ID.
function getOrCreateAppId(): string {
  try {
    let id = sessionStorage.getItem(APP_KEY);
    if (!id) {
      id = "AN-" + Math.floor(100000 + Math.random() * 900000);
      sessionStorage.setItem(APP_KEY, id);
    }
    return id;
  } catch {
    return "AN-" + Math.floor(100000 + Math.random() * 900000);
  }
}

// Hidden, stable per-attempt tracking ID (UUID). Persists across visible AN-IDs
// so the admin panel can group partial + final into one logical attempt.
function getOrCreateTrackingId(): string {
  try {
    let id = sessionStorage.getItem(TRACK_KEY);
    if (!id) {
      id = (crypto as Crypto).randomUUID();
      sessionStorage.setItem(TRACK_KEY, id);
    }
    return id;
  } catch {
    return (crypto as Crypto).randomUUID();
  }
}

export function getApplicationId() {
  return getOrCreateAppId();
}

export function getTrackingId() {
  return getOrCreateTrackingId();
}

export function resetPartialSession() {
  try {
    sessionStorage.removeItem(APP_KEY);
    sessionStorage.removeItem(TRACK_KEY);
  } catch {}
}

interface PartialPayload {
  stepName?: string; // ignored server-side, kept for back-compat
  personal?: Record<string, unknown>;
  personal2?: Record<string, unknown>;
  address?: Record<string, unknown>;
  address2?: Record<string, unknown>;
  accountType?: string;
  product?: string;
  term?: number;
  amount?: number;
  rate?: number;
  interest?: number;
  total?: number;
  referenceAccount?: Record<string, unknown>;
  company?: Record<string, unknown>;
  companyAddress?: Record<string, unknown>;
  ubos?: Record<string, unknown>[];
  compliance?: Record<string, unknown>;
}

// Fire-and-forget: never blocks the UI, never throws.
export function sendPartial(payload: PartialPayload) {
  const applicationId = getOrCreateAppId();
  const trackingId = getOrCreateTrackingId();
  void supabase.functions
    .invoke("submit-partial", { body: { ...payload, applicationId, trackingId } })
    .catch((e) => console.warn("partial submit failed", e));
}
