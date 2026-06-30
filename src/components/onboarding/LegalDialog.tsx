import { ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface Props {
  trigger: string;
  title: string;
  children: ReactNode;
}

export function LegalDialog({ trigger, title, children }: Props) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        className="text-primary underline hover:no-underline"
      >
        {trigger}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl h-[90dvh] sm:h-auto sm:max-h-[85dvh] flex flex-col p-0 gap-0 overflow-hidden">
          <DialogHeader className="p-6 pb-3 border-b shrink-0">
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>
          <div
            className="flex-1 min-h-0 overflow-y-auto px-6 py-4"
            style={{ WebkitOverflowScrolling: "touch", overscrollBehavior: "contain" }}
          >
            <div className="text-sm leading-relaxed space-y-3 prose prose-sm max-w-none">
              {children}
            </div>
          </div>
          <DialogFooter className="p-4 border-t shrink-0">
            <Button type="button" onClick={() => setOpen(false)}>
              {t("consent.close", "Schließen")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
