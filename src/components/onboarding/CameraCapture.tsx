import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Camera, RefreshCw, X, Check, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

export type FrameShape = "card" | "passport";

const MAX_CAPTURE_DIMENSION = 1280;
const CAPTURE_QUALITY = 0.78;

interface Props {
  open: boolean;
  onClose: () => void;
  onCapture: (file: { name: string; dataUrl: string; type: string }) => void;
  /** card = ID-1 landscape (1.586:1) · passport = portrait (3:4) */
  frame?: FrameShape;
  /** Sub-hint in the header (e.g. "Front of ID card") */
  hint?: string;
  /** Filename used when saving */
  filename?: string;
  /** Use front camera (selfie) instead of back camera */
  facingMode?: "environment" | "user";
}

export function CameraCapture({
  open, onClose, onCapture, frame = "card", hint, filename = "camera.jpg",
  facingMode = "environment",
}: Props) {
  const { t } = useTranslation();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  // Acquire / release the camera stream when the dialog opens/closes.
  useEffect(() => {
    let cancelled = false;
    if (!open) return;
    setError(null); setReady(false); setPreview(null);

    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setError(t("camera.unsupported")); return;
        }
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facingMode }, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        });
        if (cancelled) { s.getTracks().forEach((tr) => tr.stop()); return; }
        streamRef.current = s;
        setStream(s);
      } catch (e: unknown) {
        const name = (e as { name?: string })?.name;
        setError(name === "NotAllowedError" ? t("camera.denied") : t("camera.failed"));
      }
    })();

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
      setStream(null);
      setReady(false);
    };
  }, [open, t, facingMode]);

  // Attach the stream AFTER the <video> element has mounted in the DOM.
  // This is critical for mobile Safari/Chrome where the element renders
  // conditionally and the previous "set srcObject inline" pattern raced.
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !stream) return;
    v.srcObject = stream;
    const tryPlay = () => v.play().then(() => setReady(true)).catch(() => { /* ignore */ });
    if (v.readyState >= 1) tryPlay();
    else v.addEventListener("loadedmetadata", tryPlay, { once: true });
  }, [stream]);

  const capture = () => {
    const v = videoRef.current; const c = canvasRef.current;
    if (!v || !c) return;
    const sourceWidth = v.videoWidth;
    const sourceHeight = v.videoHeight;
    const scale = Math.min(1, MAX_CAPTURE_DIMENSION / Math.max(sourceWidth, sourceHeight));
    c.width = Math.max(1, Math.round(sourceWidth * scale));
    c.height = Math.max(1, Math.round(sourceHeight * scale));
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(v, 0, 0, c.width, c.height);
    setPreview(c.toDataURL("image/jpeg", CAPTURE_QUALITY));
  };

  const retake = () => setPreview(null);

  const confirm = () => {
    if (!preview) return;
    onCapture({ name: filename, dataUrl: preview, type: "image/jpeg" });
    onClose();
  };

  // Frame aspect: card 1.586:1, passport 3:4 (portrait)
  const frameClass = frame === "passport"
    ? "aspect-[3/4] w-[68%] max-w-[280px]"
    : "aspect-[1.586/1] w-[88%] max-w-[480px]";

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent
        className="p-0 max-w-2xl w-[100vw] h-[100dvh] sm:h-auto sm:max-h-[92vh] sm:w-auto rounded-none sm:rounded-2xl bg-background overflow-hidden flex flex-col"
      >
        <DialogTitle className="sr-only">{t("camera.title")}</DialogTitle>

        {/* Header */}
        <div className="px-4 py-3 border-b bg-card flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="font-semibold text-base truncate">{t("camera.title")}</div>
            {hint && <div className="text-xs text-muted-foreground truncate">{hint}</div>}
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={onClose} aria-label={t("common.close")}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Camera area */}
        <div className="relative flex-1 bg-black overflow-hidden">
          {error ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 text-foreground bg-card">
              <AlertTriangle className="h-10 w-10 text-destructive mb-3" />
              <div className="font-semibold mb-1">{t("camera.errorTitle")}</div>
              <div className="text-sm text-muted-foreground max-w-sm">{error}</div>
              <Button type="button" variant="outline" className="mt-4" onClick={onClose}>
                {t("common.close")}
              </Button>
            </div>
          ) : preview ? (
            <img src={preview} alt="preview" className="absolute inset-0 w-full h-full object-contain" />
          ) : (
            <>
              <video
                ref={videoRef}
                muted
                playsInline
                className={cn(
                  "absolute inset-0 w-full h-full object-cover transition-opacity",
                  ready ? "opacity-100" : "opacity-0",
                )}
              />
              {!ready && (
                <div className="absolute inset-0 flex items-center justify-center text-primary-foreground/80">
                  <div className="flex items-center gap-2 text-sm">
                    <Camera className="h-5 w-5 animate-pulse" /> {t("camera.starting")}
                  </div>
                </div>
              )}

              {/* Frame overlay */}
              {ready && (
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <div
                    className={cn("relative rounded-2xl border-2 border-white/90", frameClass)}
                    style={{ boxShadow: "0 0 0 9999px rgba(0,0,0,0.55)" }}
                  >
                    {(["tl", "tr", "bl", "br"] as const).map((c) => (
                      <span
                        key={c}
                        className={cn(
                          "absolute h-6 w-6 border-primary",
                          c === "tl" && "top-0 left-0 border-t-4 border-l-4 rounded-tl-2xl",
                          c === "tr" && "top-0 right-0 border-t-4 border-r-4 rounded-tr-2xl",
                          c === "bl" && "bottom-0 left-0 border-b-4 border-l-4 rounded-bl-2xl",
                          c === "br" && "bottom-0 right-0 border-b-4 border-r-4 rounded-br-2xl",
                        )}
                      />
                    ))}
                  </div>
                  <div className="mt-4 px-3 py-1.5 rounded-full bg-black/60 text-white text-xs sm:text-sm">
                    {t("camera.alignHint")}
                  </div>
                </div>
              )}
            </>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Action bar */}
        <div className="px-4 py-3 border-t bg-card shrink-0 safe-bottom">
          {preview ? (
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="outline" size="lg" className="h-12" onClick={retake}>
                <RefreshCw className="h-5 w-5" /> {t("camera.retake")}
              </Button>
              <Button type="button" size="lg" className="h-12" onClick={confirm}>
                <Check className="h-5 w-5" /> {t("camera.use")}
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              size="lg"
              className="w-full h-14 text-base"
              disabled={!ready || !!error}
              onClick={capture}
            >
              <Camera className="h-5 w-5" /> {t("camera.capture")}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
