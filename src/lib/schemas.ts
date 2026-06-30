import { z } from "zod";

export const personalSchema = z.object({
  salutation: z.enum(["herr", "frau", "divers"], { required_error: "Bitte Anrede wählen" }),
  firstName: z.string().trim().min(2, "Mind. 2 Zeichen").max(60),
  lastName: z.string().trim().min(2, "Mind. 2 Zeichen").max(60),
  birthDate: z.string().min(1, "Pflichtfeld"),
  birthPlace: z.string().trim().min(2, "Pflichtfeld").max(80),
  nationality: z.string().trim().min(2, "Pflichtfeld").max(60),
  email: z.string().trim().email("Ungültige E-Mail").max(255),
  phone: z.string().trim().min(6, "Ungültige Nummer").max(30),
});
export type PersonalData = z.infer<typeof personalSchema>;

export const addressSchema = z.object({
  street: z.string().trim().min(2).max(80),
  houseNumber: z.string().trim().min(1).max(10),
  zip: z.string().trim().regex(/^\d{4,6}$/, "Ungültige PLZ"),
  city: z.string().trim().min(2).max(80),
  country: z.string().trim().min(2).max(60),
  taxResidency: z.string().trim().min(2).max(60).optional().or(z.literal("")),
  taxId: z.string().trim().max(20).optional().or(z.literal("")),
  occupation: z.string().trim().max(80).optional().or(z.literal("")),
});
export type AddressData = z.infer<typeof addressSchema>;

export const companySchema = z.object({
  companyName: z.string().trim().min(2, "Pflichtfeld").max(120),
  legalForm: z.enum(["gmbh", "ug", "ag", "gbr", "einzelunternehmen", "kg", "ohg", "sonstige"], {
    required_error: "Bitte Rechtsform wählen",
  }),
  registerNumber: z.string().trim().max(40).optional().or(z.literal("")),
  registerCourt: z.string().trim().max(80).optional().or(z.literal("")),
  vatId: z.string().trim().max(40).optional().or(z.literal("")),
  taxNumber: z.string().trim().max(40).optional().or(z.literal("")),
  foundingDate: z.string().min(1, "Pflichtfeld"),
  businessPurpose: z.string().trim().min(3, "Pflichtfeld").max(300),
  companyEmail: z.string().trim().email("Ungültige E-Mail").max(255),
  companyPhone: z.string().trim().min(6, "Ungültige Nummer").max(30),
});
export type CompanyData = z.infer<typeof companySchema>;

export const uboSchema = z.object({
  firstName: z.string().trim().min(2).max(60),
  lastName: z.string().trim().min(2).max(60),
  birthDate: z.string().min(1, "Pflichtfeld"),
  nationality: z.string().trim().min(2).max(60),
  sharePercent: z.number().min(25, "Mind. 25 %").max(100),
  address: z.string().trim().min(5, "Pflichtfeld").max(200),
});
export type UboData = z.infer<typeof uboSchema>;

export const complianceSchema = z.object({
  taxResidency: z.string().trim().min(2, "Pflichtfeld").max(60),
  usPerson: z.enum(["yes", "no"], { required_error: "Pflichtfeld" }),
  pep: z.enum(["yes", "no"], { required_error: "Pflichtfeld" }),
  pepDetails: z.string().trim().max(300).optional().or(z.literal("")),
  occupation: z.string().trim().min(1, "Pflichtfeld").max(80),
  occupationOther: z.string().trim().max(80).optional().or(z.literal("")),
  industry: z.string().trim().min(1, "Pflichtfeld").max(80),
  industryOther: z.string().trim().max(80).optional().or(z.literal("")),
  incomeRange: z.enum(["lt30k", "30to60k", "60to100k", "100to250k", "gt250k"], { required_error: "Pflichtfeld" }),
  fundsOrigin: z.enum(["salary", "savings", "inheritance", "sale", "business", "other"], { required_error: "Pflichtfeld" }),
  fundsOriginDetails: z.string().trim().max(300).optional().or(z.literal("")),
}).refine((d) => d.pep === "no" || (d.pepDetails && d.pepDetails.length >= 3), {
  message: "Bitte Funktion angeben", path: ["pepDetails"],
}).refine((d) => d.fundsOrigin !== "other" || (d.fundsOriginDetails && d.fundsOriginDetails.length >= 3), {
  message: "Bitte angeben", path: ["fundsOriginDetails"],
}).refine((d) => d.occupation !== "other" || (d.occupationOther && d.occupationOther.length >= 2), {
  message: "Bitte angeben", path: ["occupationOther"],
}).refine((d) => d.industry !== "other" || (d.industryOther && d.industryOther.length >= 2), {
  message: "Bitte angeben", path: ["industryOther"],
});

export const OCCUPATION_OPTIONS = [
  "employee", "civilServant", "selfEmployed", "freelancer", "executive",
  "worker", "trainee", "student", "retired", "homemaker", "jobSeeker", "other",
] as const;

export const INDUSTRY_OPTIONS = [
  "it", "finance", "health", "education", "trade", "industry", "construction",
  "transport", "hospitality", "publicService", "media", "consulting", "agriculture", "other",
] as const;
export type ComplianceData = z.infer<typeof complianceSchema>;

export const consentSchema = z.object({
  agb: z.literal(true, { errorMap: () => ({ message: "Pflicht" }) }),
  privacy: z.literal(true, { errorMap: () => ({ message: "Pflicht" }) }),
  pricelist: z.literal(true, { errorMap: () => ({ message: "Pflicht" }) }),
  deposit: z.literal(true, { errorMap: () => ({ message: "Pflicht" }) }),
  schufa: z.literal(true, { errorMap: () => ({ message: "Pflicht" }) }),
  withdrawal: z.literal(true, { errorMap: () => ({ message: "Pflicht" }) }),
});
export type ConsentData = z.infer<typeof consentSchema>;
