import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

// Minimal shared strings for the ETCONX Projects workspace.
// Covers EN, FR (français), AR (العربية — RTL), PT (português), SW (Kiswahili).
const resources = {
  en: {
    common: {
      projects: "Projects",
      portfolios: "Portfolios",
      programs: "Programs",
      overview: "Overview",
      map: "Global Map",
      executive_report: "Executive Report",
      language: "Language",
      status: "Status",
      country: "Country",
      health: "Health",
      progress: "Progress",
      budget: "Budget",
      currency: "Currency",
      monte_carlo: "Monte Carlo",
      run_simulation: "Run simulation",
      iterations: "Iterations",
      photos: "Photos",
      upload: "Upload",
      loading: "Loading…",
      no_data: "No data",
      save: "Save",
      delete: "Delete",
      open: "Open",
    },
  },
  fr: {
    common: {
      projects: "Projets", portfolios: "Portefeuilles", programs: "Programmes",
      overview: "Aperçu", map: "Carte mondiale", executive_report: "Rapport exécutif",
      language: "Langue", status: "Statut", country: "Pays", health: "Santé",
      progress: "Avancement", budget: "Budget", currency: "Devise",
      monte_carlo: "Monte Carlo", run_simulation: "Lancer la simulation",
      iterations: "Itérations", photos: "Photos", upload: "Téléverser",
      loading: "Chargement…", no_data: "Aucune donnée", save: "Enregistrer",
      delete: "Supprimer", open: "Ouvrir",
    },
  },
  ar: {
    common: {
      projects: "المشاريع", portfolios: "المحافظ", programs: "البرامج",
      overview: "نظرة عامة", map: "الخريطة العالمية", executive_report: "التقرير التنفيذي",
      language: "اللغة", status: "الحالة", country: "الدولة", health: "الصحة",
      progress: "التقدم", budget: "الميزانية", currency: "العملة",
      monte_carlo: "مونت كارلو", run_simulation: "تشغيل المحاكاة",
      iterations: "التكرارات", photos: "الصور", upload: "رفع",
      loading: "جاري التحميل…", no_data: "لا توجد بيانات", save: "حفظ",
      delete: "حذف", open: "فتح",
    },
  },
  pt: {
    common: {
      projects: "Projetos", portfolios: "Portfólios", programs: "Programas",
      overview: "Visão geral", map: "Mapa global", executive_report: "Relatório executivo",
      language: "Idioma", status: "Estado", country: "País", health: "Saúde",
      progress: "Progresso", budget: "Orçamento", currency: "Moeda",
      monte_carlo: "Monte Carlo", run_simulation: "Executar simulação",
      iterations: "Iterações", photos: "Fotos", upload: "Enviar",
      loading: "Carregando…", no_data: "Sem dados", save: "Salvar",
      delete: "Excluir", open: "Abrir",
    },
  },
  sw: {
    common: {
      projects: "Miradi", portfolios: "Kikundi cha Miradi", programs: "Programu",
      overview: "Muhtasari", map: "Ramani ya Kimataifa", executive_report: "Ripoti ya Utendaji",
      language: "Lugha", status: "Hali", country: "Nchi", health: "Afya",
      progress: "Maendeleo", budget: "Bajeti", currency: "Sarafu",
      monte_carlo: "Monte Carlo", run_simulation: "Endesha muundo",
      iterations: "Marudio", photos: "Picha", upload: "Pakia",
      loading: "Inapakia…", no_data: "Hakuna data", save: "Hifadhi",
      delete: "Futa", open: "Fungua",
    },
  },
};

if (!i18n.isInitialized) {
  void i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources,
      fallbackLng: "en",
      supportedLngs: ["en", "fr", "ar", "pt", "sw"],
      ns: ["common"],
      defaultNS: "common",
      interpolation: { escapeValue: false },
      detection: { order: ["localStorage", "navigator"], caches: ["localStorage"] },
    });

  if (typeof document !== "undefined") {
    const applyDir = (lng: string) => {
      document.documentElement.lang = lng;
      document.documentElement.dir = lng === "ar" ? "rtl" : "ltr";
    };
    applyDir(i18n.language || "en");
    i18n.on("languageChanged", applyDir);
  }
}

export default i18n;
export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "ar", label: "العربية" },
  { code: "pt", label: "Português" },
  { code: "sw", label: "Kiswahili" },
];
