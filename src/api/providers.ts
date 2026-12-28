import { z } from 'zod';

const query = `query ProviderDirectory($size: Int!) {
  searchProviders {
    providers(pageSize: $size) {
      providers { id name avatar languages }
    }
  }
}`;

const providerSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  avatar: z
    .string()
    .regex(/^\/portraits\/[a-z0-9-]+\.svg$/i)
    .nullable(),
  languages: z.array(z.string()),
});

const directorySchema = z.object({
  errors: z.array(z.unknown()).optional(),
  data: z.object({
    searchProviders: z.object({
      providers: z.object({ providers: z.array(providerSchema) }),
    }),
  }),
});

export type Provider = z.infer<typeof providerSchema>;

function toProvider(provider: Provider): Provider {
  const languages = [...new Set(provider.languages)].map((language) =>
    language
      .toLowerCase()
      .replaceAll('_', ' ')
      .replace(/\b[a-z]/g, (letter) => letter.toUpperCase()),
  );
  return { ...provider, languages };
}

export async function getProviders(samples: Provider[] = []): Promise<Provider[]> {
  const response = await fetch('/api/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'omit',
    body: JSON.stringify({ query, variables: { size: 6 - samples.length } }),
  });

  if (!response.ok) throw new Error('Provider request failed');

  const { data, errors } = directorySchema.parse(await response.json());
  if (errors?.length) throw new Error('Provider query failed');

  const results = data.searchProviders.providers.providers.map(toProvider);
  const [first, ...remaining] = samples;
  return first ? [first, ...results, ...remaining] : results;
}
