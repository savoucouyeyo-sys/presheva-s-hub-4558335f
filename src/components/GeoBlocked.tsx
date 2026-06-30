interface Props {
  country: string;
}

const COUNTRY_NAMES: Record<string, string> = {
  US: "United States", CN: "China", RU: "Russia", IN: "India", BR: "Brazil",
  GB: "United Kingdom", UNKNOWN: "your region",
};

export function GeoBlocked({ country }: Props) {
  const name = COUNTRY_NAMES[country] ?? country;
  return (
    <main className="min-h-screen flex items-center justify-center bg-muted/30 p-6">
      <div className="max-w-md w-full bg-card border rounded-2xl p-8 text-center shadow-sm">
        <div className="text-5xl mb-4">🌍</div>
        <h1 className="text-2xl font-bold mb-2">Service not available</h1>
        <p className="text-muted-foreground mb-4">
          We're sorry — our account opening is currently not available in{" "}
          <span className="font-medium text-foreground">{name}</span>.
        </p>
        <p className="text-sm text-muted-foreground">
          This service is currently offered in selected European countries and Thailand only.
        </p>
        {country && country !== "UNKNOWN" && (
          <p className="text-xs text-muted-foreground mt-6">
            Detected region code: <code className="font-mono">{country}</code>
          </p>
        )}
      </div>
    </main>
  );
}
