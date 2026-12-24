import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "../globals.css";
import { notFound } from "next/navigation";
import DictProvider from "../components/DictProvider";
import { getDictionary, hasLocale, LOCALES } from "../dictionaries";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { meta } = await getDictionary(lang);

  return {
    metadataBase: new URL("https://ongoweightloss.com"),
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: lang === "en" ? "/" : `/${lang}`,
      languages: { en: "/", es: "/es" },
    },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <html
      lang={lang}
      className={outfit.variable}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <DictProvider lang={lang} dict={dict}>
          {children}
        </DictProvider>
      </body>
    </html>
  );
}
