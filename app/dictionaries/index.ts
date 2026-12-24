import type en from "./en.json";

// en.json is the reference: es.json must have the same keys or the type check fails
export type Dict = typeof en;

export const LOCALES = ["en", "es"] as const;
export type Locale = (typeof LOCALES)[number];

export const hasLocale = (value: string): value is Locale =>
  (LOCALES as readonly string[]).includes(value);

const dictionaries: Record<Locale, () => Promise<Dict>> = {
  en: () => import("./en.json").then((m) => m.default),
  es: () => import("./es.json").then((m) => m.default),
};

export const getDictionary = (locale: Locale) => dictionaries[locale]();
