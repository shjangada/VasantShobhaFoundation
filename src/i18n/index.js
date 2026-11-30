import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import en from './en';
import mr from './mr';
import { MARATHI_ENABLED } from './config';

const DICTS = { en, mr };
const Ctx = createContext({ lang: 'en', setLang: () => {}, t: (k) => en[k] ?? k });

const readLang = () => {
  if (!MARATHI_ENABLED) return 'en';
  try { return localStorage.getItem('vsf-lang') === 'mr' ? 'mr' : 'en'; } catch { return 'en'; }
};

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readLang);
  const setLang = useCallback((l) => { setLangState(l); try { localStorage.setItem('vsf-lang', l); } catch { /* storage unavailable */ } }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const t = useCallback((key) => DICTS[lang]?.[key] ?? en[key] ?? key, [lang]);
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useI18n = () => useContext(Ctx);
export const canSwitchLanguage = () => MARATHI_ENABLED && Object.keys(mr).length > 0;
