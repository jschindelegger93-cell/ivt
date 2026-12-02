import settings from '../data/settings.json';
import faqData from '../data/faq.json';

export const S = settings;
export const LIVE = import.meta.env.PUBLIC_SITE_LIVE === 'true';
export const FAQ = faqData.groups;
export const allFaq = () => FAQ.flatMap((g) => g.items);
export const homeFaq = () => allFaq().filter((i: any) => i.home);

/** "Text mit {Marker}" -> HTML mit <mark> */
export function marker(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/\{(.+?)\}/g, '<mark>$1</mark>');
}
export const fmtDate = (d: Date) =>
  d.toLocaleDateString('de-AT', { day: 'numeric', month: 'long', year: 'numeric' });
