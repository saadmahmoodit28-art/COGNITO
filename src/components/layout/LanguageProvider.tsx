"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { InterfaceLang, NAV_LABELS } from "@/lib/i18n";

interface LanguageContextValue {
  lang: InterfaceLang;
  dir: "ltr" | "rtl";
  setLang: (lang: InterfaceLang) => void;
  t: (typeof NAV_LABELS)["en"];
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  dir: "ltr",
  setLang: () => {},
  t: NAV_LABELS.en,
});

export function LanguageProvider({
  initialLang = "en",
  children,
}: {
  initialLang?: InterfaceLang;
  children: React.ReactNode;
}) {
  const [lang, setLangState] = useState<InterfaceLang>(initialLang);

  const applyDir = useCallback((nextLang: InterfaceLang) => {
    const dir = nextLang === "ur" ? "rtl" : "ltr";
    document.documentElement.dir = dir;
    document.documentElement.lang = nextLang;
  }, []);

  useEffect(() => {
    const stored = window.localStorage.getItem("cognito-lang");
    if (stored === "ur" || stored === "en") {
      setLangState(stored);
      applyDir(stored);
    } else {
      applyDir(initialLang);
    }
  }, [applyDir, initialLang]);

  const setLang = useCallback(
    (nextLang: InterfaceLang) => {
      setLangState(nextLang);
      window.localStorage.setItem("cognito-lang", nextLang);
      applyDir(nextLang);
    },
    [applyDir]
  );

  return (
    <LanguageContext.Provider
      value={{
        lang,
        dir: lang === "ur" ? "rtl" : "ltr",
        setLang,
        t: NAV_LABELS[lang],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
