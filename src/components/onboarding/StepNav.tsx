import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";

interface Props {
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  hideBack?: boolean;
}

export function StepNav({ onBack, onNext, nextLabel, nextDisabled, hideBack }: Props) {
  const { t } = useTranslation();
  return (
    <div>
      {/* Desktop / Tablet inline */}
      <div className="hidden sm:flex items-center justify-between gap-4 pt-6 border-t mt-8">
        {!hideBack ? (
          <Button type="button" variant="ghost" onClick={onBack}>
            <ArrowLeft /> {t("common.back")}
          </Button>
        ) : <div />}
        <Button type="button" onClick={onNext} disabled={nextDisabled} size="lg">
          {nextLabel ?? t("common.next")} <ArrowRight />
        </Button>
      </div>

      {/* Mobile sticky bottom action bar */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 border-t bg-card/95 backdrop-blur safe-bottom px-4 pt-3">
        <div className="flex items-center gap-2">
          {!hideBack && (
            <Button
              type="button"
              variant="outline"
              onClick={onBack}
              className="h-12 w-12 p-0 rounded-xl shrink-0"
              aria-label={t("common.back")}
            >
              <ArrowLeft />
            </Button>
          )}
          <Button
            type="button"
            onClick={onNext}
            disabled={nextDisabled}
            className="flex-1 h-12 text-base font-semibold rounded-xl shadow-[var(--shadow-elevated)]"
          >
            {nextLabel ?? t("common.next")} <ArrowRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
