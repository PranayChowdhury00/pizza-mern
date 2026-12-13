let lang = 'en';
try { lang = localStorage.getItem('cc_lang') || 'en'; } catch {}
export const getLang = () => lang;
export const setLang = (l) => { lang = l; document.documentElement.lang = l; try { localStorage.setItem('cc_lang', l); } catch {} };
export const L = (en, bn) => (lang === 'bn' ? bn : en);
