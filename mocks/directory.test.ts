import { expect, it, vi } from 'vitest';
import { getProviders } from '../src/api/providers';
import { directoryPage } from './directory';

it('loads the local profiles using the directory request sent by the app', async () => {
  vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
    expect(url).toBe('/api/graphql');
    expect(options.method).toBe('POST');
    const page = directoryPage(String(options.body));
    for (const row of page.data.searchProviders.providers.providers) {
      expect(Object.keys(row).sort()).toEqual(['avatar', 'id', 'languages', 'name']);
    }
    return Response.json(page);
  });

  const profiles = await getProviders();
  expect(profiles).toHaveLength(4);
  expect(new Set(profiles.map((p) => p.id)).size).toBe(4);
  expect(profiles[0]?.languages).toEqual(['German']);
});

it('honors the page size and rejects unknown operations', () => {
  const query =
    'query ProviderDirectory($size: Int!) { searchProviders { providers(pageSize: $size) { providers { id } } } }';
  const page = directoryPage(JSON.stringify({ query, variables: { size: 2 } }));
  expect(page.data.searchProviders.providers.providers).toHaveLength(2);
  expect(() => directoryPage('{"query":"query Other { id }","variables":{"size":2}}')).toThrow();
});
