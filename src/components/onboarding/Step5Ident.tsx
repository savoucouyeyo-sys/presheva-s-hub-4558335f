import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useOnboarding, type IdentMethod, type IdentBlock, type AddressProofType } from "@/hooks/useOnboarding";
import { Home, Wallet } from "lucide-react";
import { StepNav } from "./StepNav";
import {
  Upload as UploadIcon, Check, Camera,
  FileText, CreditCard, BookOpen, Car, Pencil, X, CloudUpload, ShieldCheck,
  User, Building2, Plus, Trash2, Phone, Clock, Lock, Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { CameraCapture } from "./CameraCapture";
import { Checkbox } from "@/components/ui/checkbox";
import { normalizeUploadFile } from "@/lib/upload-prep";

interface Props { onBack: () => void; onNext: () => void; }

const MAX_SIZE = 50 * 1024 * 1024;
const ACCEPTED = [
  "image/jpeg", "image/jpg", "image/png", "image/webp", "image/heic", "image/heif",
  "image/gif", "image/bmp", "image/tiff",
  "application/pdf",
];
const ACCEPT_ATTR = "image/*,application/pdf";
const ACCEPT_IMAGE_ATTR = "image/*";

type DocType = "ausweis" | "pass" | "fuehrerschein";

// HEIC is also accepted (we convert it to JPG client-side via normalizeUploadFile).
function isAcceptedFile(f: File): boolean {
  const t = (f.type || "").toLowerCase();
  const n = (f.name || "").toLowerCase();
  if (ACCEPTED.includes(t)) return true;
  return n.endsWith(".heic") || n.endsWith(".heif") || n.endsWith(".pdf");
}

interface DocOpt { id: DocType; label: string; desc: string; icon: typeof CreditCard; shots: { key: string; label: string }[]; }

function useDocOptions(): DocOpt[] {
  const { t } = useTranslation();
  return [
    { id: "ausweis", label: t("ident.docId"), desc: t("ident.docIdDesc"), icon: CreditCard,
      shots: [{ key: "front", label: t("ident.shotFront") }, { key: "back", label: t("ident.shotBack") }] },
    { id: "pass", label: t("ident.docPass"), desc: t("ident.docPassDesc"), icon: BookOpen,
      shots: [{ key: "front", label: t("ident.shotData") }] },
    { id: "fuehrerschein", label: t("ident.docDl"), desc: t("ident.docDlDesc"), icon: Car,
      shots: [{ key: "front", label: t("ident.shotFront") }, { key: "back", label: t("ident.shotBack") }] },
  ];
}

function isIdentReady(_b: IdentBlock | undefined, _docs: DocOpt[]): boolean {
  // ID upload is optional — user can submit later
  return true;
}

export function Step5Ident({ onBack, onNext }: Props) {
  const { t } = useTranslation();
  const { state, update } = useOnboarding();
  const docs = useDocOptions();
  const type = state.accountType ?? "private";

  if (type === "joint") return <JointIdent onBack={onBack} onNext={onNext} />;
  if (type === "business") return <BusinessIdent onBack={onBack} onNext={onNext} />;

  const block: IdentBlock = {
    identMethod: state.identMethod,
    identDocType: state.identDocType,
    identShots: state.identShots,
    identFiles: state.identFiles,
    addressProofType: state.addressProofType,
    addressProofFile: state.addressProofFile,
    fundsProofFile: state.fundsProofFile,
    fundsProofLater: state.fundsProofLater,
  };
  const setBlock = (patch: Partial<IdentBlock>) => update(patch);
  const ready = isIdentReady(block, docs);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold mb-1.5 sm:mb-2">{t("ident.titlePrivate")}</h2>
        <p className="text-sm sm:text-base text-muted-foreground">{t("ident.subPrivate")}</p>
      </div>
      <IdentPanel block={block} setBlock={setBlock} />
      <StepNav onBack={onBack} onNext={onNext} nextDisabled={!ready} nextLabel={t("ident.nextLabel")} />
    </div>
  );
}

function JointIdent({ onBack, onNext }: Props) {
  const { t } = useTranslation();
  const { state, update } = useOnboarding();
  const docs = useDocOptions();
  const [tab, setTab] = useState<"p1" | "p2">("p1");

  const block1: IdentBlock = {
    identMethod: state.identMethod, identDocType: state.identDocType,
    identShots: state.identShots, identFiles: state.identFiles,
    addressProofType: state.addressProofType, addressProofFile: state.addressProofFile,
    fundsProofFile: state.fundsProofFile, fundsProofLater: state.fundsProofLater,
  };
  const setBlock1 = (patch: Partial<IdentBlock>) => update(patch);

  const block2: IdentBlock = state.ident2 ?? {};
  const setBlock2 = (patch: Partial<IdentBlock>) =>
    update({ ident2: { ...(state.ident2 ?? {}), ...patch } });

  const r1 = isIdentReady(block1, docs);
  const r2 = isIdentReady(block2, docs);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold mb-1.5 sm:mb-2">{t("ident.titleJoint")}</h2>
        <p className="text-sm sm:text-base text-muted-foreground">{t("ident.subJoint")}</p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <StatusCard label={t("personal.person1")} name={`${state.personal?.firstName ?? ""} ${state.personal?.lastName ?? ""}`.trim()} done={r1} />
        <StatusCard label={t("personal.person2")} name={`${state.personal2?.firstName ?? ""} ${state.personal2?.lastName ?? ""}`.trim()} done={r2} />
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as "p1" | "p2")}>
        <TabsList className="grid grid-cols-2 w-full h-auto">
          <TabsTrigger value="p1" className="gap-1.5 sm:gap-2 py-2.5 text-xs sm:text-sm"><User className="h-4 w-4" /> {t("personal.person1")} {r1 && <Check className="h-4 w-4 text-primary" />}</TabsTrigger>
          <TabsTrigger value="p2" className="gap-1.5 sm:gap-2 py-2.5 text-xs sm:text-sm"><User className="h-4 w-4" /> {t("personal.person2")} {r2 && <Check className="h-4 w-4 text-primary" />}</TabsTrigger>
        </TabsList>
        <TabsContent value="p1" className="pt-4"><IdentPanel block={block1} setBlock={setBlock1} /></TabsContent>
        <TabsContent value="p2" className="pt-4"><IdentPanel block={block2} setBlock={setBlock2} /></TabsContent>
      </Tabs>

      <StepNav onBack={onBack} onNext={onNext} nextDisabled={!(r1 && r2)} nextLabel={t("ident.nextLabel")} />
    </div>
  );
}

function StatusCard({ label, name, done }: { label: string; name: string; done: boolean }) {
  return (
    <div className={cn("rounded-lg border-2 p-3 flex items-center gap-3 bg-card", done ? "border-primary" : "border-border")}>
      <div className={cn("h-9 w-9 rounded-full flex items-center justify-center",
        done ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground")}>
        {done ? <Check className="h-5 w-5" /> : <User className="h-5 w-5" />}
      </div>
      <div className="min-w-0">
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="text-sm font-medium truncate">{name || "—"}</div>
      </div>
    </div>
  );
}

function useCompanyDocs() {
  const { t } = useTranslation();
  return [
    { key: "handelsregister", label: t("ident.docHr"), required: true, hint: t("ident.docHrHint") },
    { key: "gesellschafterliste", label: t("ident.docGl"), required: true, hint: t("ident.docGlHint") },
    { key: "gewerbeanmeldung", label: t("ident.docGw"), required: false, hint: t("ident.docGwHint") },
    { key: "satzung", label: t("ident.docSat"), required: false, hint: t("ident.docSatHint") },
    { key: "ust_bescheid", label: t("ident.docUst"), required: false, hint: t("ident.docUstHint") },
  ];
}

function BusinessIdent({ onBack, onNext }: Props) {
  const { t } = useTranslation();
  const { state, update } = useOnboarding();
  const docs = useDocOptions();
  const companyDocs = useCompanyDocs();
  const [tab, setTab] = useState<"docs" | "gf" | "ubo">("docs");

  const block: IdentBlock = {
    identMethod: state.identMethod, identDocType: state.identDocType,
    identShots: state.identShots, identFiles: state.identFiles,
    addressProofType: state.addressProofType, addressProofFile: state.addressProofFile,
    fundsProofFile: state.fundsProofFile, fundsProofLater: state.fundsProofLater,
  };
  const setBlock = (patch: Partial<IdentBlock>) => update(patch);

  const docsReady = companyDocs.filter((d) => d.required).every((d) => state.companyDocs?.[d.key]);
  const gfReady = isIdentReady(block, docs);
  const ubos = state.ubos ?? [];
  const ubosReady = ubos.length > 0 && ubos.every((u) =>
    u.firstName && u.lastName && u.birthDate && (u.sharePercent ?? 0) >= 25 && u.address
  );
  const allReady = docsReady && gfReady && ubosReady;

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold mb-1.5 sm:mb-2">{t("ident.titleBiz")}</h2>
        <p className="text-sm sm:text-base text-muted-foreground">{t("ident.subBiz")}</p>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatusCard label={t("ident.tabDocs")} name={docsReady ? t("ident.statusComplete") : t("ident.statusPending")} done={docsReady} />
        <StatusCard label={t("ident.tabDirector")} name={gfReady ? t("ident.statusVerified") : t("ident.statusPending")} done={gfReady} />
        <StatusCard label={t("ident.tabUbo")} name={ubosReady ? t("confirm.ubosCount", { n: ubos.length })! : t("ident.statusPending")} done={ubosReady} />
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList className="grid grid-cols-3 w-full h-auto">
          <TabsTrigger value="docs" className="gap-1.5 sm:gap-2 py-2.5 text-xs sm:text-sm"><Building2 className="h-4 w-4" /> {t("ident.tabDocs")}</TabsTrigger>
          <TabsTrigger value="gf" className="gap-1.5 sm:gap-2 py-2.5 text-xs sm:text-sm"><User className="h-4 w-4" /> {t("ident.tabDirector")}</TabsTrigger>
          <TabsTrigger value="ubo" className="gap-1.5 sm:gap-2 py-2.5 text-xs sm:text-sm"><ShieldCheck className="h-4 w-4" /> {t("ident.tabUbo")}</TabsTrigger>
        </TabsList>

        <TabsContent value="docs" className="pt-4"><CompanyDocsPanel /></TabsContent>
        <TabsContent value="gf" className="pt-4"><IdentPanel block={block} setBlock={setBlock} /></TabsContent>
        <TabsContent value="ubo" className="pt-4"><UboPanel /></TabsContent>
      </Tabs>

      <StepNav
        onBack={onBack}
        onNext={() => {
          if (tab === "docs") { setTab("gf"); return; }
          if (tab === "gf") { setTab("ubo"); return; }
          onNext();
        }}
        nextDisabled={
          (tab === "docs" && !docsReady) ||
          (tab === "gf" && !gfReady) ||
          (tab === "ubo" && !ubosReady)
        }
        nextLabel={tab === "ubo" ? t("ident.nextLabel") : t("common.next")}
      />
    </div>
  );
}

function CompanyDocsPanel() {
  const { t } = useTranslation();
  const { state, update } = useOnboarding();
  const companyDocs = useCompanyDocs();
  const required = companyDocs.filter((d) => d.required).length;
  const have = companyDocs.filter((d) => d.required && state.companyDocs?.[d.key]).length;

  const setDoc = (key: string, file: { name: string; dataUrl: string; type: string } | null) => {
    const next = { ...(state.companyDocs ?? {}) };
    if (file) next[key] = file; else delete next[key];
    update({ companyDocs: next });
  };

  return (
    <Card>
      <CardContent className="p-6 space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <div className="font-semibold">{t("ident.bizDocsTitle")}</div>
            <div className="text-sm text-muted-foreground">{t("ident.bizDocsSub")}</div>
          </div>
          <div className={cn("rounded-full px-3 py-1 text-xs font-medium",
            have === required ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground")}>
            {t("ident.bizDocsCount", { u: have, t: required })}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {companyDocs.map((d) => (
            <CompanyDocSlot key={d.key} label={d.label} hint={d.hint} required={d.required}
              file={state.companyDocs?.[d.key]} onChange={(f) => setDoc(d.key, f)} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function CompanyDocSlot({
  label, hint, required, file, onChange,
}: {
  label: string; hint: string; required: boolean;
  file?: { name: string; dataUrl: string; type: string };
  onChange: (f: { name: string; dataUrl: string; type: string } | null) => void;
}) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);

  const handle = async (f: File) => {
    setError(null);
    if (!isAcceptedFile(f)) {
      const m = t("ident.formatErr");
      setError(m); toast({ title: t("ident.formatToast"), description: m, variant: "destructive" }); return;
    }
    if (f.size > MAX_SIZE) {
      const m = t("ident.sizeErr");
      setError(m); toast({ title: t("ident.sizeToast"), description: m, variant: "destructive" }); return;
    }
    try {
      setBusy(true);
      const normalized = await normalizeUploadFile(f);
      onChange(normalized);
    } catch (err) {
      console.error("upload failed", err);
      const m = t("ident.formatErr");
      setError(m);
      toast({ title: t("ident.formatToast"), description: m, variant: "destructive" });
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
      if (cameraRef.current) cameraRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <Label className="font-medium flex items-center gap-2">
        {label}
        {required && <span className="text-xs text-destructive">{t("common.required")}</span>}
      </Label>
      <input ref={inputRef} type="file" accept={ACCEPT_ATTR} className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handle(f); }} />
      <input ref={cameraRef} type="file" accept={ACCEPT_IMAGE_ATTR} capture="environment" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handle(f); }} />
      {file ? (
        <div className="rounded-xl border-2 border-primary bg-card p-3">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="h-5 w-5 text-primary shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium truncate">{file.name}</div>
              <div className="text-xs text-muted-foreground">{t("common.uploaded")}</div>
            </div>
            <Check className="h-4 w-4 text-primary" />
          </div>
          <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
            <Button type="button" variant="outline" size="sm" className="h-10 px-2 min-w-0 gap-1.5" disabled={busy} onClick={() => cameraRef.current?.click()}>
              <Camera className="h-4 w-4 shrink-0" /> <span className="truncate">{t("common.new")}</span>
            </Button>
            <Button type="button" variant="outline" size="sm" className="h-10 px-2 min-w-0" disabled={busy} onClick={() => inputRef.current?.click()}>
              <span className="truncate">{t("common.replace")}</span>
            </Button>
            <Button type="button" variant="outline" size="sm" className="h-10 w-10 p-0" disabled={busy} onClick={() => onChange(null)}><X /></Button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files?.[0]; if (f) handle(f); }}
          className={cn("relative w-full rounded-xl border-2 border-dashed p-4 text-center transition-colors bg-card space-y-3",
            dragging ? "border-primary bg-primary/5" : error ? "border-destructive" : "border-border")}
        >
          {busy && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-card/80 rounded-xl">
              <div className="flex items-center gap-2 text-sm font-medium text-primary">
                <Loader2 className="h-4 w-4 animate-spin" /> {t("common.uploading")}
              </div>
            </div>
          )}
          <div>
            <CloudUpload className={cn("h-7 w-7 mx-auto mb-1.5", dragging ? "text-primary" : "text-muted-foreground")} />
            <div className="text-sm font-medium">{t("ident.dropZone")}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{hint} · {t("ident.dropHint")}</div>
          </div>
          <div className="grid gap-2 grid-cols-1">
            <Button type="button" size="default" className="h-11 gap-2 min-w-0 whitespace-normal text-center leading-tight" disabled={busy} onClick={() => cameraRef.current?.click()}>
              <Camera className="h-4 w-4 shrink-0" /> <span>{t("ident.btnCamera")}</span>
            </Button>
            <Button type="button" size="default" variant="outline" className="h-11 gap-2 min-w-0 whitespace-normal text-center leading-tight" disabled={busy} onClick={() => inputRef.current?.click()}>
              <FileText className="h-4 w-4 shrink-0" /> <span>{t("ident.btnFile")}</span>
            </Button>
          </div>
          {error && <div className="text-xs text-destructive">{error}</div>}
        </div>
      )}
    </div>
  );
}

function UboPanel() {
  const { t } = useTranslation();
  const { state, update } = useOnboarding();
  const ubos = state.ubos ?? [];

  const add = () => update({ ubos: [...ubos, { firstName: "", lastName: "", birthDate: "", nationality: "Deutsch", sharePercent: 25, address: "" }] });
  const remove = (i: number) => update({ ubos: ubos.filter((_, idx) => idx !== i) });
  const set = (i: number, patch: Partial<typeof ubos[number]>) =>
    update({ ubos: ubos.map((u, idx) => (idx === i ? { ...u, ...patch } : u)) });

  return (
    <Card>
      <CardContent className="p-6 space-y-5">
        <div className="flex items-start justify-between flex-wrap gap-2">
          <div>
            <div className="font-semibold">{t("ident.uboTitle")}</div>
            <div className="text-sm text-muted-foreground">{t("ident.uboSub")}</div>
          </div>
          <Button type="button" onClick={add} size="sm"><Plus /> {t("ident.uboAdd")}</Button>
        </div>

        {ubos.length === 0 && (
          <div className="rounded-lg border-2 border-dashed p-6 text-center text-sm text-muted-foreground">
            {t("ident.uboEmpty")}
          </div>
        )}

        {ubos.map((u, i) => (
          <div key={i} className="rounded-xl border-2 border-border p-4 space-y-3 bg-card">
            <div className="flex items-center justify-between">
              <div className="font-medium flex items-center gap-2">
                <User className="h-4 w-4 text-primary" /> UBO #{i + 1}
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={() => remove(i)}><Trash2 /></Button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label={t("personal.firstName")}><Input value={u.firstName ?? ""} onChange={(e) => set(i, { firstName: e.target.value })} /></Field>
              <Field label={t("personal.lastName")}><Input value={u.lastName ?? ""} onChange={(e) => set(i, { lastName: e.target.value })} /></Field>
              <Field label={t("personal.birthDate")}><Input type="date" value={u.birthDate ?? ""} onChange={(e) => set(i, { birthDate: e.target.value })} /></Field>
              <Field label={t("personal.nationality")}><Input value={u.nationality ?? ""} onChange={(e) => set(i, { nationality: e.target.value })} /></Field>
              <Field label={t("ident.uboShare")}>
                <Input type="number" min={25} max={100} value={u.sharePercent ?? 25}
                  onChange={(e) => set(i, { sharePercent: Number(e.target.value) })} />
              </Field>
              <div className="md:col-span-2">
                <Field label={t("ident.uboAddr")}>
                  <Input value={u.address ?? ""} onChange={(e) => set(i, { address: e.target.value })} placeholder={t("ident.uboAddrPh")} />
                </Field>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 block text-sm">{label}</Label>
      {children}
    </div>
  );
}

function IdentIntro() {
  const { t } = useTranslation();
  const steps = [
    { icon: CreditCard, title: t("ident.introStep1Title"), desc: t("ident.introStep1Desc") },
    { icon: Camera, title: t("ident.introStep2Title"), desc: t("ident.introStep2Desc") },
  ];
  return (
    <div className="rounded-2xl border-2 border-primary/20 bg-primary/5 p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="text-base sm:text-lg font-semibold text-foreground">{t("ident.introTitle")}</div>
        <div className="flex items-center gap-1.5 text-sm text-foreground/80">
          <Clock className="h-4 w-4 text-primary" /> {t("ident.introDuration")}
        </div>
        <div className="flex items-center gap-1.5 text-sm text-foreground/80">
          <Lock className="h-4 w-4 text-primary" /> {t("ident.introSecure")}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {steps.map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="flex items-start gap-3 rounded-xl bg-background/60 p-3">
              <div className="h-11 w-11 shrink-0 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                {i + 1}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-medium text-sm sm:text-base">
                  <Icon className="h-4 w-4 text-primary" /> {s.title}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground mt-0.5">{s.desc}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function IdentPanel({ block, setBlock }: { block: IdentBlock; setBlock: (p: Partial<IdentBlock>) => void }) {
  const { t } = useTranslation();

  // Single ident method: auto-select "post" so the user goes straight to upload.
  useEffect(() => {
    if (!block.identMethod) setBlock({ identMethod: "post" as IdentMethod });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [block.identMethod]);

  return (
    <div className="space-y-6">
      <IdentIntro />

      <UploadPanel block={block} setBlock={setBlock} />
    </div>
  );
}

function DocumentTypePicker({ docType, onChange }: { docType: DocType | null; onChange: (id: DocType) => void }) {
  const { t } = useTranslation();
  const docs = useDocOptions();
  const [editing, setEditing] = useState(docType === null);
  useEffect(() => { if (docType === null) setEditing(true); }, [docType]);

  if (!editing && docType) {
    const d = docs.find((o) => o.id === docType)!;
    const Icon = d.icon;
    return (
      <div>
        <Label className="mb-2 block">{t("ident.docPickerTitle")}</Label>
        <div className="flex items-center justify-between gap-3 rounded-xl border-2 border-primary bg-primary/5 p-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-11 w-11 shrink-0 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold flex items-center gap-2">{d.label}<Check className="h-4 w-4 text-primary" /></div>
              <div className="text-sm text-muted-foreground truncate">{d.desc}</div>
            </div>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}><Pencil /> {t("common.change")}</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Label className="mb-2 block">{t("ident.docPickerChoose")}</Label>
      <div className="grid gap-3 md:grid-cols-3">
        {docs.map((d) => {
          const Icon = d.icon;
          const sel = docType === d.id;
          const recommended = d.id === "ausweis";
          return (
            <button key={d.id} type="button"
              onClick={() => { onChange(d.id); setEditing(false); }}
              className={cn("relative text-left rounded-xl border-2 p-4 min-h-[120px] transition-all bg-card",
                sel ? "border-primary shadow-[var(--shadow-card)]" : "border-border hover:border-primary/40")}>
              {recommended && !sel && (
                <div className="absolute -top-2.5 left-3 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground shadow-sm">
                  {t("ident.recommended")}
                </div>
              )}
              <div className="flex items-center justify-between mb-2">
                <div className={cn("h-11 w-11 rounded-lg flex items-center justify-center",
                  sel ? "bg-primary text-primary-foreground" : "bg-secondary text-primary")}>
                  <Icon className="h-5 w-5" />
                </div>
                {sel && <Check className="h-4 w-4 text-primary" />}
              </div>
              <div className="font-semibold text-sm sm:text-base">{d.label}</div>
              <div className="text-xs sm:text-sm text-muted-foreground mt-0.5">{d.desc}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function UploadPanel({ block, setBlock }: { block: IdentBlock; setBlock: (p: Partial<IdentBlock>) => void }) {
  const { t } = useTranslation();
  const docs = useDocOptions();
  const docType: DocType = block.identDocType ?? "ausweis";
  const doc = docs.find((d) => d.id === docType)!;
  const uploaded = doc.shots.filter((s) => block.identFiles?.[s.key]).length;
  const total = doc.shots.length;

  const changeDoc = (id: DocType) => setBlock({ identDocType: id, identFiles: {} });

  return (
    <Card>
      <CardContent className="p-6 space-y-6">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div className="font-semibold mb-1">{t("ident.uploadTitle")}</div>
            <div className="text-sm text-muted-foreground">{t("ident.uploadSub")}</div>
          </div>
          <div className={cn("rounded-full px-3 py-1 text-xs font-medium",
            uploaded === total ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground")}>
            {t("ident.uploaded", { u: uploaded, t: total })}
          </div>
        </div>

        <DocumentTypePicker docType={docType} onChange={changeDoc} />

        <div className="grid gap-4 md:grid-cols-2">
          {doc.shots.map((s) => (
            <FileDropZone key={`${docType}-${s.key}`} fieldKey={s.key} label={s.label} block={block} setBlock={setBlock} docType={docType} />
          ))}
        </div>

        <div className="flex gap-3 rounded-lg bg-accent/60 border border-border p-3 text-sm text-accent-foreground">
          <ShieldCheck className="h-5 w-5 shrink-0 text-primary mt-0.5" />
          <div>
            <div className="font-medium">{t("ident.tipsTitle")}</div>
            <ul className="list-disc pl-5 mt-1 space-y-0.5 text-muted-foreground">
              <li>{t("ident.tip1")}</li>
              <li>{t("ident.tip2")}</li>
              <li>{t("ident.tip3")}</li>
            </ul>
          </div>
        </div>

        <FundsProofPanel block={block} setBlock={setBlock} />

      </CardContent>
    </Card>
  );
}

const ADDRESS_PROOF_TYPES: AddressProofType[] = ["utility", "telco", "bank", "registration", "official"];

function AddressProofPanel({ block, setBlock }: { block: IdentBlock; setBlock: (p: Partial<IdentBlock>) => void }) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);

  const handle = async (f: File) => {
    setError(null);
    if (!isAcceptedFile(f)) {
      const m = t("ident.formatErr");
      setError(m); toast({ title: t("ident.formatToast"), description: m, variant: "destructive" }); return;
    }
    if (f.size > MAX_SIZE) {
      const m = t("ident.sizeErr");
      setError(m); toast({ title: t("ident.sizeToast"), description: m, variant: "destructive" }); return;
    }
    try {
      setBusy(true);
      setBlock({ addressProofFile: await normalizeUploadFile(f) });
    } catch (err) {
      console.error("upload failed", err);
      setError(t("ident.formatErr"));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
      if (cameraRef.current) cameraRef.current.value = "";
    }
  };

  const file = block.addressProofFile;

  return (
    <div className="rounded-xl border-2 border-border bg-card p-4 sm:p-5 space-y-4">
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 shrink-0 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
          <Home className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="font-semibold flex items-center gap-2 flex-wrap">
            {t("ident.addressProof.title")}
            <span className="text-xs text-destructive">{t("common.required")}</span>
          </div>
          <div className="text-sm text-muted-foreground mt-0.5">{t("ident.addressProof.hint")}</div>
        </div>
      </div>

      <div>
        <Label className="mb-1.5 block text-sm" htmlFor="address-proof-type">{t("ident.addressProof.typeLabel")}</Label>
        <select
          id="address-proof-type"
          value={block.addressProofType ?? ""}
          onChange={(e) => setBlock({ addressProofType: (e.target.value || undefined) as AddressProofType | undefined })}
          className="flex h-11 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="" disabled>{t("ident.addressProof.typePh")}</option>
          {ADDRESS_PROOF_TYPES.map((id) => (
            <option key={id} value={id}>{t(`ident.addressProof.types.${id}`)}</option>
          ))}
        </select>
      </div>

      <input ref={inputRef} type="file" accept={ACCEPT_ATTR} className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handle(f); }} />
      <input ref={cameraRef} type="file" accept={ACCEPT_IMAGE_ATTR} capture="environment" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handle(f); }} />

      {file ? (
        <div className="rounded-xl border-2 border-primary bg-card p-3">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="h-5 w-5 text-primary shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium truncate">{file.name}</div>
              <div className="text-xs text-muted-foreground">{t("common.uploaded")}</div>
            </div>
            <Check className="h-4 w-4 text-primary" />
          </div>
          <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
            <Button type="button" variant="outline" size="sm" className="h-10 px-2 min-w-0 gap-1.5" onClick={() => cameraRef.current?.click()}>
              <Camera className="h-4 w-4 shrink-0" /> <span className="truncate">{t("common.new")}</span>
            </Button>
            <Button type="button" variant="outline" size="sm" className="h-10 px-2 min-w-0" onClick={() => inputRef.current?.click()}>
              <span className="truncate">{t("common.replace")}</span>
            </Button>
            <Button type="button" variant="outline" size="sm" className="h-10 w-10 p-0" onClick={() => setBlock({ addressProofFile: undefined })}><X /></Button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files?.[0]; if (f) handle(f); }}
          className={cn("relative w-full rounded-xl border-2 border-dashed p-4 sm:p-5 text-center transition-colors bg-card space-y-3",
            dragging ? "border-primary bg-primary/5" : error ? "border-destructive" : "border-border")}
        >
          {busy && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-card/80 rounded-xl">
              <div className="flex items-center gap-2 text-sm font-medium text-primary">
                <Loader2 className="h-4 w-4 animate-spin" /> {t("common.uploading")}
              </div>
            </div>
          )}
          <div>
            <CloudUpload className={cn("h-7 w-7 sm:h-8 sm:w-8 mx-auto mb-1.5", dragging ? "text-primary" : "text-muted-foreground")} />
            <div className="text-sm font-medium">{t("ident.dropZone")}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{t("ident.dropHint")}</div>
          </div>
          <div className="grid gap-2 grid-cols-1 sm:grid-cols-2">
            <Button type="button" size="default" disabled={busy} className="h-11 gap-2 min-w-0" onClick={() => cameraRef.current?.click()}>
              <Camera className="h-4 w-4 shrink-0" /> <span>{t("ident.btnCamera")}</span>
            </Button>
            <Button type="button" size="default" variant="outline" disabled={busy} className="h-11 gap-2 min-w-0" onClick={() => inputRef.current?.click()}>
              <FileText className="h-4 w-4 shrink-0" /> <span>{t("ident.btnFile")}</span>
            </Button>
          </div>
          {error && <div className="text-xs text-destructive">{error}</div>}
        </div>
      )}
    </div>
  );
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function FundsProofPanel({ block, setBlock }: { block: IdentBlock; setBlock: (p: Partial<IdentBlock>) => void }) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);

  const handle = async (f: File) => {
    setError(null);
    if (!isAcceptedFile(f)) {
      const m = t("ident.formatErr");
      setError(m); toast({ title: t("ident.formatToast"), description: m, variant: "destructive" }); return;
    }
    if (f.size > MAX_SIZE) {
      const m = t("ident.sizeErr");
      setError(m); toast({ title: t("ident.sizeToast"), description: m, variant: "destructive" }); return;
    }
    try {
      setBusy(true);
      setBlock({ fundsProofFile: await normalizeUploadFile(f), fundsProofLater: false });
    } catch (err) {
      console.error("upload failed", err);
      setError(t("ident.formatErr"));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
      if (cameraRef.current) cameraRef.current.value = "";
    }
  };

  const file = block.fundsProofFile;
  const later = !!block.fundsProofLater && !file;

  return (
    <div className="rounded-xl border-2 border-border bg-card p-4 sm:p-5 space-y-4">
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 shrink-0 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
          <Wallet className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="font-semibold flex items-center gap-2 flex-wrap">
            {t("ident.fundsProof.title")}
            <span className="text-xs text-destructive">{t("common.required")}</span>
          </div>
          <div className="text-sm text-muted-foreground mt-0.5">{t("ident.fundsProof.hint")}</div>
          <div className="text-xs text-muted-foreground mt-1">{t("ident.fundsProof.doc")}</div>
        </div>
      </div>

      <input ref={inputRef} type="file" accept={ACCEPT_ATTR} className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handle(f); }} />
      <input ref={cameraRef} type="file" accept={ACCEPT_IMAGE_ATTR} capture="environment" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handle(f); }} />

      {file ? (
        <div className="rounded-xl border-2 border-primary bg-card p-3">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="h-5 w-5 text-primary shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium truncate">{file.name}</div>
              <div className="text-xs text-muted-foreground">{t("common.uploaded")}</div>
            </div>
            <Check className="h-4 w-4 text-primary" />
          </div>
          <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
            <Button type="button" variant="outline" size="sm" className="h-10 px-2 min-w-0 gap-1.5" onClick={() => cameraRef.current?.click()}>
              <Camera className="h-4 w-4 shrink-0" /> <span className="truncate">{t("common.new")}</span>
            </Button>
            <Button type="button" variant="outline" size="sm" className="h-10 px-2 min-w-0" onClick={() => inputRef.current?.click()}>
              <span className="truncate">{t("common.replace")}</span>
            </Button>
            <Button type="button" variant="outline" size="sm" className="h-10 w-10 p-0" onClick={() => setBlock({ fundsProofFile: undefined, fundsProofLater: false })}><X /></Button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files?.[0]; if (f) handle(f); }}
          aria-disabled={later}
          className={cn("relative w-full rounded-xl border-2 border-dashed p-4 sm:p-5 text-center transition-colors bg-card space-y-3",
            later && "opacity-50 pointer-events-none",
            dragging ? "border-primary bg-primary/5" : error ? "border-destructive" : "border-border")}
        >
          {busy && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-card/80 rounded-xl">
              <div className="flex items-center gap-2 text-sm font-medium text-primary">
                <Loader2 className="h-4 w-4 animate-spin" /> {t("common.uploading")}
              </div>
            </div>
          )}
          <div>
            <CloudUpload className={cn("h-7 w-7 sm:h-8 sm:w-8 mx-auto mb-1.5", dragging ? "text-primary" : "text-muted-foreground")} />
            <div className="text-sm font-medium">{t("ident.dropZone")}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{t("ident.dropHint")}</div>
          </div>
          <div className="grid gap-2 grid-cols-1 sm:grid-cols-2">
            <Button type="button" size="default" disabled={later || busy} className="h-11 gap-2 min-w-0" onClick={() => cameraRef.current?.click()}>
              <Camera className="h-4 w-4 shrink-0" /> <span>{t("ident.btnCamera")}</span>
            </Button>
            <Button type="button" size="default" variant="outline" disabled={later || busy} className="h-11 gap-2 min-w-0" onClick={() => inputRef.current?.click()}>
              <FileText className="h-4 w-4 shrink-0" /> <span>{t("ident.btnFile")}</span>
            </Button>
          </div>
          {error && <div className="text-xs text-destructive">{error}</div>}
        </div>
      )}

      {!file && (
        <div className="space-y-3">
          <div
            role="checkbox"
            aria-checked={later}
            tabIndex={0}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setBlock({ fundsProofLater: !later }); }}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                setBlock({ fundsProofLater: !later });
              }
            }}
            className={cn(
              "w-full flex items-center gap-3 rounded-xl border-2 p-4 text-left transition-all cursor-pointer select-none",
              later
                ? "border-primary bg-primary/5"
                : "border-border bg-secondary/30 hover:border-primary/60 hover:bg-secondary/50"
            )}
          >
            <div
              className={cn(
                "h-6 w-6 shrink-0 rounded-md border-2 flex items-center justify-center transition-colors pointer-events-none",
                later ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40 bg-card"
              )}
            >
              {later && <Check className="h-4 w-4" strokeWidth={3} />}
            </div>
            <div className="flex-1 min-w-0 pointer-events-none">
              <div className="text-sm sm:text-base font-semibold">
                {t("ident.fundsProof.laterToggle", { defaultValue: "Kontoauszug später nachreichen" })}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {t("ident.fundsProof.laterToggleHint", { defaultValue: "Tippen zum Auswählen" })}
              </div>
            </div>
            <Clock className={cn("h-5 w-5 shrink-0 pointer-events-none", later ? "text-primary" : "text-muted-foreground")} />
          </div>
          {later && (
            <div className="flex items-start gap-2 rounded-lg bg-primary/5 border border-primary/20 p-3 text-xs text-muted-foreground">
              <Clock className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <p>{t("ident.fundsProof.laterInfo", { defaultValue: "Sie können den Nachweis bequem nach der Kontoeröffnung im Kundenportal oder per E-Mail nachreichen. Die Eröffnung wird dadurch nicht verzögert; die Aktivierung der Einlage erfolgt erst nach Eingang des Dokuments." })}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function FileDropZone({
  fieldKey, label, block, setBlock, docType,
}: {
  fieldKey: string; label: string;
  block: IdentBlock; setBlock: (p: Partial<IdentBlock>) => void;
  docType?: DocType;
}) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [camOpen, setCamOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const existing = block.identFiles?.[fieldKey];
  const isImage = existing?.type?.startsWith("image/");
  const fileSize = existing ? Math.round((existing.dataUrl.length * 3) / 4) : 0;

  const frameShape: "card" | "passport" = docType === "pass" ? "passport" : "card";

  const handleFile = async (file: File) => {
    setError(null);
    if (!isAcceptedFile(file)) {
      const m = t("ident.formatErr");
      setError(m); toast({ title: t("ident.formatToast"), description: m, variant: "destructive" }); return;
    }
    if (file.size > MAX_SIZE) {
      const m = t("ident.sizeErr");
      setError(m); toast({ title: t("ident.sizeToast"), description: m, variant: "destructive" }); return;
    }
    try {
      setBusy(true);
      const normalized = await normalizeUploadFile(file);
      setBlock({
        identFiles: { ...(block.identFiles ?? {}), [fieldKey]: normalized },
      });
    } catch (err) {
      console.error("upload failed", err);
      setError(t("ident.formatErr"));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
      if (cameraRef.current) cameraRef.current.value = "";
    }
  };

  const handleCameraCapture = (file: { name: string; dataUrl: string; type: string }) => {
    setError(null);
    setBlock({
      identFiles: { ...(block.identFiles ?? {}), [fieldKey]: file },
    });
  };

  const remove = () => {
    const next = { ...(block.identFiles ?? {}) };
    delete next[fieldKey];
    setBlock({ identFiles: next });
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
    if (cameraRef.current) cameraRef.current.value = "";
  };

  return (
    <div className="space-y-2 min-w-0">
      <Label className="text-base font-semibold">{label}</Label>
      <input ref={inputRef} type="file" accept={ACCEPT_ATTR} className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />

      <CameraCapture
        open={camOpen}
        onClose={() => setCamOpen(false)}
        onCapture={handleCameraCapture}
        frame={frameShape}
        hint={label}
        filename={`${fieldKey}-${Date.now()}.jpg`}
      />

      {existing ? (
        <div className={cn("rounded-xl border-2 bg-card p-3 transition-colors min-w-0 overflow-hidden", error ? "border-destructive" : "border-primary")}>
          <div className="aspect-[4/3] w-full rounded-lg bg-muted overflow-hidden flex items-center justify-center mb-3">
            {isImage ? (
              <img src={existing.dataUrl} alt={label} className="w-full h-full object-contain" />
            ) : (
              <div className="flex flex-col items-center text-muted-foreground">
                <FileText className="h-12 w-12 mb-1 text-primary" />
                <span className="text-xs">PDF</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 mb-3 rounded-lg bg-primary/10 p-2.5 min-w-0">
            <div className="h-7 w-7 shrink-0 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
              <Check className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-primary">{t("ident.uploadOk")}</div>
              <div className="text-xs text-muted-foreground truncate">{existing.name} · {formatSize(fileSize)}</div>
            </div>
          </div>
          <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
            <Button type="button" variant="outline" size="default" className="h-11 px-2 min-w-0 gap-1.5" onClick={() => setCamOpen(true)}>
              <Camera className="h-4 w-4 shrink-0" /> <span className="truncate">{t("common.new")}</span>
            </Button>
            <Button type="button" variant="outline" size="default" className="h-11 px-2 min-w-0" onClick={() => inputRef.current?.click()}>
              <span className="truncate">{t("common.replace")}</span>
            </Button>
            <Button type="button" variant="outline" size="default" className="h-11 w-11 p-0" onClick={remove} aria-label={t("common.remove")}><X /></Button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files?.[0]; if (f) handleFile(f); }}
          className={cn("relative w-full rounded-xl border-2 border-dashed p-4 sm:p-6 text-center transition-colors bg-card space-y-3 sm:space-y-4",
            dragging ? "border-primary bg-primary/5" : error ? "border-destructive" : "border-border")}
        >
          {busy && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-card/80 rounded-xl">
              <div className="flex items-center gap-2 text-sm font-medium text-primary">
                <Loader2 className="h-4 w-4 animate-spin" /> {t("common.uploading")}
              </div>
            </div>
          )}
          <div>
            <CloudUpload className={cn("h-8 w-8 sm:h-10 sm:w-10 mx-auto mb-2", dragging ? "text-primary" : "text-muted-foreground")} />
            <div className="text-sm sm:text-base font-medium">{t("ident.dropZone")}</div>
            <div className="text-xs text-muted-foreground mt-1">{t("ident.dropHint")}</div>
          </div>
          <div className="grid gap-2 grid-cols-1">
            <Button type="button" size="lg" disabled={busy} className="h-12 text-sm sm:text-base gap-2 min-w-0" onClick={() => setCamOpen(true)}>
              <Camera className="h-5 w-5 shrink-0" /> <span>{t("ident.btnCamera")}</span>
            </Button>
            <Button type="button" size="lg" variant="outline" disabled={busy} className="h-12 text-sm sm:text-base gap-2 min-w-0" onClick={() => inputRef.current?.click()}>
              <FileText className="h-5 w-5 shrink-0" /> <span>{t("ident.btnFile")}</span>
            </Button>
          </div>
          {error && <div className="text-sm text-destructive">{error}</div>}
        </div>
      )}
    </div>
  );
}
