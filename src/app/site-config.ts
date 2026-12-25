export type ConsentChoice = "accepted" | "declined";

export type AdPlacement = "inArticle" | "lessonEnd" | "sectionEnd";

type SiteConfig = {
  analyticsMeasurementId: string;
  adsensePublisherId: string;
  adsenseSlots: Record<AdPlacement, string>;
  supportUrl: string;
  digitalProductsUrl: string;
  newsletterUrl: string;
};

declare global {
  interface Window {
    __CS_SITE_CONFIG__?: Partial<SiteConfig>;
    adsbygoogle?: unknown[];
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const raw = typeof window === "undefined" ? undefined : window.__CS_SITE_CONFIG__;

export const SITE_CONFIG: SiteConfig = {
  analyticsMeasurementId: validAnalyticsId(raw?.analyticsMeasurementId) ? raw!.analyticsMeasurementId! : "",
  adsensePublisherId: validPublisherId(raw?.adsensePublisherId) ? raw!.adsensePublisherId! : "",
  adsenseSlots: {
    inArticle: slotId("inArticle"),
    lessonEnd: slotId("lessonEnd"),
    sectionEnd: slotId("sectionEnd"),
  },
  supportUrl: validHttpsUrl(raw?.supportUrl) ? raw!.supportUrl! : "",
  digitalProductsUrl: validHttpsUrl(raw?.digitalProductsUrl) ? raw!.digitalProductsUrl! : "",
  newsletterUrl: validHttpsUrl(raw?.newsletterUrl) ? raw!.newsletterUrl! : "",
};

export const OPTIONAL_SERVICES_CONFIGURED = Boolean(
  SITE_CONFIG.analyticsMeasurementId ||
    (SITE_CONFIG.adsensePublisherId && Object.values(SITE_CONFIG.adsenseSlots).some(Boolean)),
);

function slotId(placement: AdPlacement) {
  const value = raw?.adsenseSlots?.[placement];
  return validSlotId(value) ? value : "";
}

function validAnalyticsId(value: unknown): value is string {
  return typeof value === "string" && /^G-[A-Z0-9]+$/.test(value);
}

function validPublisherId(value: unknown): value is string {
  return typeof value === "string" && /^ca-pub-\d{16}$/.test(value);
}

function validSlotId(value: unknown): value is string {
  return typeof value === "string" && /^\d+$/.test(value);
}

function validHttpsUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.trim() !== value || !value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && Boolean(url.hostname);
  } catch {
    return false;
  }
}
