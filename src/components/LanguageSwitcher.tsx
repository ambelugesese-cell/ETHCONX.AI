import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";
import i18n, { SUPPORTED_LANGUAGES } from "@/lib/i18n";

export function LanguageSwitcher() {
  const { i18n: hookI18n } = useTranslation();
  const current = hookI18n.language?.split("-")[0] ?? "en";
  return (
    <div className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1 text-xs">
      <Globe className="h-3.5 w-3.5 text-muted-foreground" />
      <select
        aria-label="Language"
        value={current}
        onChange={(e) => void i18n.changeLanguage(e.target.value)}
        className="bg-transparent outline-none"
      >
        {SUPPORTED_LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>{l.label}</option>
        ))}
      </select>
    </div>
  );
}
