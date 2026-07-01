// Clean SVG flag components — bank-style, no emojis.
// Rendered as a rounded rectangle with subtle border.

type Props = { className?: string };

const wrap = (children: React.ReactNode, className?: string) => (
  <span
    className={
      "inline-block overflow-hidden rounded-md ring-1 ring-black/10 shadow-sm shrink-0 " +
      (className ?? "h-8 w-12")
    }
    aria-hidden
  >
    <svg viewBox="0 0 60 40" preserveAspectRatio="xMidYMid slice" className="block h-full w-full">
      {children}
    </svg>
  </span>
);

export const FlagFR = ({ className }: Props) =>
  wrap(
    <>
      <rect width="20" height="40" fill="#0055A4" />
      <rect x="20" width="20" height="40" fill="#FFFFFF" />
      <rect x="40" width="20" height="40" fill="#EF4135" />
    </>,
    className
  );

export const FlagDE = ({ className }: Props) =>
  wrap(
    <>
      <rect width="60" height="13.33" y="0" fill="#000000" />
      <rect width="60" height="13.34" y="13.33" fill="#DD0000" />
      <rect width="60" height="13.33" y="26.67" fill="#FFCE00" />
    </>,
    className
  );

export const FlagGB = ({ className }: Props) =>
  wrap(
    <>
      <rect width="60" height="40" fill="#012169" />
      <path d="M0,0 L60,40 M60,0 L0,40" stroke="#FFFFFF" strokeWidth="6" />
      <path d="M0,0 L60,40 M60,0 L0,40" stroke="#C8102E" strokeWidth="3" />
      <path d="M30,0 V40 M0,20 H60" stroke="#FFFFFF" strokeWidth="10" />
      <path d="M30,0 V40 M0,20 H60" stroke="#C8102E" strokeWidth="6" />
    </>,
    className
  );

export const FlagIT = ({ className }: Props) =>
  wrap(
    <>
      <rect width="20" height="40" fill="#009246" />
      <rect x="20" width="20" height="40" fill="#FFFFFF" />
      <rect x="40" width="20" height="40" fill="#CE2B37" />
    </>,
    className
  );

export const FlagES = ({ className }: Props) =>
  wrap(
    <>
      <rect width="60" height="40" fill="#AA151B" />
      <rect y="10" width="60" height="20" fill="#F1BF00" />
    </>,
    className
  );

export const FlagPT = ({ className }: Props) =>
  wrap(
    <>
      <rect width="60" height="40" fill="#FF0000" />
      <rect width="24" height="40" fill="#006600" />
      <circle cx="24" cy="20" r="5" fill="#FFFF00" stroke="#000" strokeWidth="0.4" />
    </>,
    className
  );

export const FlagNL = ({ className }: Props) =>
  wrap(
    <>
      <rect width="60" height="13.33" fill="#AE1C28" />
      <rect width="60" height="13.34" y="13.33" fill="#FFFFFF" />
      <rect width="60" height="13.33" y="26.67" fill="#21468B" />
    </>,
    className
  );

export const FlagPL = ({ className }: Props) =>
  wrap(
    <>
      <rect width="60" height="20" fill="#FFFFFF" />
      <rect width="60" height="20" y="20" fill="#DC143C" />
    </>,
    className
  );

export const FlagDK = ({ className }: Props) =>
  wrap(
    <>
      <rect width="60" height="40" fill="#C60C30" />
      <rect x="17" width="6" height="40" fill="#FFFFFF" />
      <rect y="17" width="60" height="6" fill="#FFFFFF" />
    </>,
    className
  );

export const FlagLU = ({ className }: Props) =>
  wrap(
    <>
      <rect width="60" height="13.33" fill="#ED2939" />
      <rect width="60" height="13.34" y="13.33" fill="#FFFFFF" />
      <rect width="60" height="13.33" y="26.67" fill="#00A1DE" />
    </>,
    className
  );

export const FLAGS: Record<string, React.FC<Props>> = {
  fr: FlagFR,
  de: FlagDE,
  en: FlagGB,
  gb: FlagGB,
  it: FlagIT,
  es: FlagES,
  pt: FlagPT,
  nl: FlagNL,
  pl: FlagPL,
  dk: FlagDK,
  lu: FlagLU,
};
