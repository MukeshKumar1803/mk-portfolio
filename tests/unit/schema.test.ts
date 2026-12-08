import { describe, expect, it } from 'vitest';
import {
  personSchema,
  projectSchema,
  serializeJsonLd,
  websiteSchema,
} from '../../src/lib/schema';

describe('serializeJsonLd', () => {
  it('escapes closing script tags', () => {
    const output = serializeJsonLd({ value: '</script><script>alert(1)</script>' });

    expect(output).not.toContain('</script>');
    expect(output).toContain('\\u003c/script>');
  });
});

describe('personSchema', () => {
  it('describes the site owner', () => {
    const schema = personSchema();

    expect(schema['@type']).toBe('Person');
    expect(schema.name).toBe('Mukesh Kumar');
    expect(schema.sameAs).toContain('https://github.com/MukeshKumar1803');
  });
});

describe('websiteSchema', () => {
  it('describes the portfolio site', () => {
    const schema = websiteSchema();

    expect(schema['@type']).toBe('WebSite');
    expect(schema.url).toContain('mukesh-portfolio.pages.dev');
  });
});

describe('projectSchema', () => {
  it('describes a case study', () => {
    const schema = projectSchema({
      title: 'Song',
      description: 'A music PWA case study.',
      url: 'https://mukesh-portfolio.pages.dev/projects/song/',
      keywords: ['React', 'Supabase'],
    });

    expect(schema['@type']).toBe('CreativeWork');
    expect(schema.name).toBe('Song');
    expect(schema.keywords).toBe('React, Supabase');
    expect(schema.author).toMatchObject({ name: 'Mukesh Kumar' });
  });
});
