// Zentrale Schema.org-Erzeugung (JSON-LD). Alle Knoten sind über @id verknüpft,
// damit Google und KI-Suchsysteme ein zusammenhängendes Bild des Unternehmens erhalten.
import { S } from './site';

const abs = (site: URL | string, p = '/') => new URL(p, site).href;
export const ORG_ID = (site: URL | string) => abs(site, '/#organization');
export const WEB_ID = (site: URL | string) => abs(site, '/#website');

const DISTRICTS = [
  'Innere Stadt','Leopoldstadt','Landstraße','Wieden','Margareten','Mariahilf','Neubau','Josefstadt','Alsergrund','Favoriten','Simmering','Meidling',
  'Hietzing','Penzing','Rudolfsheim-Fünfhaus','Ottakring','Hernals','Währing','Döbling','Brigittenau','Floridsdorf','Donaustadt','Liesing',
];

export function organization(site: URL | string, services: { name: string; url: string; description: string }[] = []) {
  const node: any = {
    '@type': ['RealEstateAgent', 'LocalBusiness'],
    '@id': ORG_ID(site),
    name: S.brand,
    legalName: S.name,
    alternateName: ['I.V.T. Gebäudeverwaltung', 'IVT Hausverwaltung Wien', 'I.V.T.'],
    slogan: S.claim,
    description:
      'Hausverwaltung in Wien für Zinshäuser und Wohnungseigentumsanlagen. Technische und allgemeine Verwaltung mit Juristen, Technikern und Buchhaltern im Haus. Familiengeführt seit 1980.',
    url: abs(site),
    logo: { '@type': 'ImageObject', url: abs(site, '/logo.png'), width: 512, height: 512 },
    image: abs(site, '/og.jpg'),
    telephone: S.phone,
    email: S.email,
    foundingDate: S.founded,
    founder: S.founders.map((name) => ({ '@type': 'Person', name })),
    vatID: S.uid,
    identifier: { '@type': 'PropertyValue', propertyID: 'Firmenbuchnummer', value: S.fn },
    address: {
      '@type': 'PostalAddress',
      streetAddress: S.street,
      postalCode: S.zip,
      addressLocality: S.city,
      addressRegion: 'Wien',
      addressCountry: S.country,
    },
    openingHoursSpecification: S.hours.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days.map((d) => `https://schema.org/${d}`),
      opens: h.opens,
      closes: h.closes,
    })),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: S.phone,
      email: S.email,
      areaServed: 'AT',
      availableLanguage: ['de'],
    },
    areaServed: [
      { '@type': 'City', name: 'Wien', sameAs: 'https://www.wikidata.org/wiki/Q1741' },
      ...DISTRICTS.map((name) => ({ '@type': 'AdministrativeArea', name: `Wien ${name}` })),
    ],
    knowsAbout: [
      'Hausverwaltung', 'Zinshausverwaltung', 'WEG-Verwaltung', 'Wohnungseigentumsgesetz 2002', 'Mietrechtsgesetz',
      'Verwalterwechsel', 'Technische Gebäudeverwaltung', 'Betriebskostenabrechnung', 'Instandhaltungsvorausschau', 'Eigentümerversammlung',
    ],
    memberOf: { '@type': 'Organization', name: S.chamber },
    employee: S.team.map((t) => ({ '@type': 'Person', name: t.name, jobTitle: t.role, worksFor: { '@id': ORG_ID(site) } })),
  };
  if (S.geo?.lat && S.geo?.lng) node.geo = { '@type': 'GeoCoordinates', latitude: S.geo.lat, longitude: S.geo.lng };
  if (S.sameAs?.length) node.sameAs = S.sameAs;
  if (services.length)
    node.hasOfferCatalog = {
      '@type': 'OfferCatalog',
      name: 'Leistungen der IVT Hausverwaltung',
      itemListElement: services.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', '@id': abs(site, s.url) + '#service', name: s.name, description: s.description, url: abs(site, s.url) },
      })),
    };
  return node;
}

export const website = (site: URL | string) => ({
  '@type': 'WebSite',
  '@id': WEB_ID(site),
  url: abs(site),
  name: S.brand,
  inLanguage: 'de-AT',
  publisher: { '@id': ORG_ID(site) },
});

export const webpage = (site: URL | string, path: string, name: string, description: string, type = 'WebPage', extra: any = {}) => ({
  '@type': type,
  '@id': abs(site, path) + '#webpage',
  url: abs(site, path),
  name,
  description,
  inLanguage: 'de-AT',
  isPartOf: { '@id': WEB_ID(site) },
  about: { '@id': ORG_ID(site) },
  ...extra,
});

export const breadcrumb = (site: URL | string, items: { name: string; url: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Startseite', url: '/' }, ...items].map((it, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: it.name,
    item: abs(site, it.url),
  })),
});

export const faqPage = (site: URL | string, path: string, items: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  '@id': abs(site, path) + '#faq',
  mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
});

export const service = (site: URL | string, path: string, name: string, description: string, serviceType: string, audience?: string, area?: string) => ({
  '@type': 'Service',
  '@id': abs(site, path) + '#service',
  name,
  description,
  serviceType,
  url: abs(site, path),
  provider: { '@id': ORG_ID(site) },
  areaServed: area ? { '@type': 'AdministrativeArea', name: area } : { '@type': 'City', name: 'Wien' },
  ...(audience ? { audience: { '@type': 'Audience', audienceType: audience } } : {}),
  offers: { '@type': 'Offer', availability: 'https://schema.org/InStock', priceSpecification: { '@type': 'PriceSpecification', description: 'Honorar nach individuellem Angebot' } },
});

export const article = (site: URL | string, path: string, a: { title: string; description: string; date: Date; updated?: Date; category?: string; sources?: { name: string; url?: string }[] }) => ({
  '@type': 'Article',
  '@id': abs(site, path) + '#article',
  headline: a.title,
  description: a.description,
  datePublished: a.date.toISOString(),
  dateModified: (a.updated ?? a.date).toISOString(),
  inLanguage: 'de-AT',
  image: abs(site, '/og.jpg'),
  mainEntityOfPage: abs(site, path),
  author: { '@id': ORG_ID(site) },
  publisher: { '@id': ORG_ID(site) },
  isAccessibleForFree: true,
  ...(a.category ? { articleSection: a.category } : {}),
  ...(a.sources?.length ? { citation: a.sources.map((s) => ({ '@type': 'CreativeWork', name: s.name, ...(s.url ? { url: s.url } : {}) })) } : {}),
  speakable: { '@type': 'SpeakableSpecification', cssSelector: ['.answer'] },
});

export const howTo = (site: URL | string, path: string, name: string, description: string, steps: { title: string; text: string }[]) => ({
  '@type': 'HowTo',
  '@id': abs(site, path) + '#howto',
  name,
  description,
  step: steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.title, text: s.text })),
});

export const dataset = (site: URL | string, path: string, d: { name: string; description: string; from: string; to: string; files: string[] }) => ({
  '@type': 'Dataset',
  '@id': abs(site, path) + '#dataset',
  name: d.name,
  description: d.description,
  url: abs(site, path),
  inLanguage: 'de-AT',
  isAccessibleForFree: true,
  license: 'https://creativecommons.org/licenses/by/4.0/',
  creator: { '@type': 'GovernmentOrganization', name: 'Statistik Austria', url: 'https://www.statistik.at' },
  isBasedOn: 'https://data.statistik.gv.at',
  temporalCoverage: `${d.from}/${d.to}`,
  spatialCoverage: { '@type': 'Country', name: 'Österreich' },
  variableMeasured: 'Verbraucherpreisindex (Indexpunkte)',
  distribution: d.files.map((f) => ({ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: f })),
});
export const webApp = (site: URL | string, path: string, name: string, description: string) => ({
  '@type': 'WebApplication',
  '@id': abs(site, path) + '#rechner',
  name,
  description,
  url: abs(site, path),
  applicationCategory: 'FinanceApplication',
  operatingSystem: 'Web',
  inLanguage: 'de-AT',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
  provider: { '@id': ORG_ID(site) },
});
