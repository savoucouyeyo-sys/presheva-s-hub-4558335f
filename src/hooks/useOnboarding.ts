import { createContext, useContext, useEffect, useState } from "react";
import type { ProductId, Term } from "@/lib/rates";
import type { PersonalData, AddressData, CompanyData, UboData, ComplianceData, ConsentData } from "@/lib/schemas";

export type IdentMethod = "video" | "post" | "eid";
export type AccountType = "private" | "joint" | "business";

export type AddressProofType = "utility" | "telco" | "bank" | "registration" | "official";

export interface IdentBlock {
  identMethod?: IdentMethod;
  identDocType?: "ausweis" | "pass" | "fuehrerschein";
  identShots?: Record<string, string>;
  identFiles?: Record<string, { name: string; dataUrl: string; type: string }>;
  addressProofType?: AddressProofType;
  addressProofFile?: { name: string; dataUrl: string; type: string };
  fundsProofFile?: { name: string; dataUrl: string; type: string };
  fundsProofLater?: boolean;
}

export interface OnboardingState extends IdentBlock {
  product: ProductId;
  term: Term;
  amount: number;
  rate: number;
  interest: number;
  total: number;
  locked: boolean;

  /** Gewähltes BNP-Land (Kontositz). */
  country?: string;
  /** Währung des Landes (EUR/GBP/DKK). */
  currency?: string;

  accountType?: AccountType;

  personal?: Partial<PersonalData>;
  personal2?: Partial<PersonalData>;

  address?: Partial<AddressData>;
  address2?: Partial<AddressData>;
  address2SameAsPerson1?: boolean;

  company?: Partial<CompanyData>;
  companyAddress?: Partial<AddressData>;
  companyDocs?: Record<string, { name: string; dataUrl: string; type: string }>;
  ubos?: Partial<UboData>[];

  // Person 2 ident block (gemeinschaft)
  ident2?: IdentBlock;

  referenceAccount?: {
    iban: string;
    holder: string;
    bic?: string;
    bankName?: string;
    country?: string;
  };

  compliance?: Partial<ComplianceData>;
  consents?: Partial<ConsentData>;

  applicationId?: string;

  /** Liveness-Check Kanal-Auswahl (vor Antrag absenden). */
  liveness?: {
    channel: "phone" | "email" | "whatsapp";
    contact: string;
  };
}

const DEFAULT: OnboardingState = {
  product: "festgeld",
  term: 12,
  amount: 50000,
  rate: 0,
  interest: 0,
  total: 0,
  locked: false,
};

const KEY = "onboarding_state_v2";

export function loadState(): OnboardingState {
  if (typeof window === "undefined") return DEFAULT;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return DEFAULT;
    return { ...DEFAULT, ...JSON.parse(raw) };
  } catch {
    return DEFAULT;
  }
}

export function saveState(s: OnboardingState) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

export function useOnboardingStore() {
  const [state, setState] = useState<OnboardingState>(() => loadState());
  useEffect(() => {
    saveState(state);
  }, [state]);

  const update = (patch: Partial<OnboardingState>) =>
    setState((prev) => ({ ...prev, ...patch }));
  const reset = () => setState(DEFAULT);

  return { state, update, reset };
}

export const OnboardingCtx = createContext<ReturnType<typeof useOnboardingStore> | null>(null);

export function useOnboarding() {
  const ctx = useContext(OnboardingCtx);
  if (!ctx) throw new Error("useOnboarding must be used within OnboardingCtx.Provider");
  return ctx;
}
