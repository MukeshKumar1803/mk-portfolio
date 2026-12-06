import { site } from '../data/site';

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export type PersonSchema = {
  '@context': string;
  '@type': 'Person';
  name: string;
  jobTitle: string;
  email: string;
  url: string;
  sameAs: string[];
  address: {
    '@type': string;
    addressLocality: string;
    addressCountry: string;
  };
};

export function personSchema(): PersonSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    jobTitle: site.role,
    email: `mailto:${site.email}`,
    url: site.url,
    sameAs: [site.github],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Hyderabad',
      addressCountry: 'IN',
    },
  };
}

export type WebsiteSchema = {
  '@context': string;
  '@type': 'WebSite';
  name: string;
  url: string;
  description: string;
};

export function websiteSchema(): WebsiteSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: `${site.name} — Portfolio`,
    url: site.url,
    description: site.defaultDescription,
  };
}

export type ProjectSchema = {
  '@context': string;
  '@type': 'CreativeWork';
  name: string;
  description: string;
  url: string;
  image?: string;
  dateCreated?: string;
  keywords: string;
  author: {
    '@type': 'Person';
    name: string;
    url: string;
  };
};

export interface ProjectSchemaInput {
  title: string;
  description: string;
  url: string;
  image?: string;
  dateCreated?: string;
  keywords: string[];
}

export function projectSchema(input: ProjectSchemaInput): ProjectSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: input.title,
    description: input.description,
    url: input.url,
    ...(input.image ? { image: input.image } : {}),
    ...(input.dateCreated ? { dateCreated: input.dateCreated } : {}),
    keywords: input.keywords.join(', '),
    author: {
      '@type': 'Person',
      name: site.name,
      url: site.url,
    },
  };
}
