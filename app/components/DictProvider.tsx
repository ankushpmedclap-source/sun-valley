"use client";

import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import type { Dict, Locale } from "../dictionaries";

const Context = createContext<{ lang: Locale; dict: Dict } | null>(null);

export default function DictProvider({
  lang,
  dict,
  children,
}: {
  lang: Locale;
  dict: Dict;
  children: ReactNode;
}) {
  return <Context value={{ lang, dict }}>{children}</Context>;
}

function useLanguage() {
  const value = useContext(Context);
  if (!value) throw new Error("DictProvider is missing");
  return value;
}

export const useDict = () => useLanguage().dict;
export const useLocale = () => useLanguage().lang;

// fill("Review {n}", { n: 2 }) → "Review 2"
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (match, key) => String(values[key] ?? match));
