import { z } from 'zod';

const endpoint = import.meta.env.VITE_GRAPHQL_URL || 'https://api-dev.aepsy.com/graphql';

const query = `query ProviderDirectory($size: Int!) {
  searchProviders(input: { clientTypes: [], languages: [], providerAreas: [] }) {
    providers(pageNum: 1, pageSize: $size) {
      providers {
        userInfo { firebaseUid avatar }
        userName { firstName lastName }
        profile { languageInfo { primaryLanguage supportedLanguages } }
      }
    }
  }
}`;

const providerSchema = z.object({
  userInfo: z.object({
    firebaseUid: z.string().min(1),
    avatar: z.string().nullish(),
  }),
  userName: z.object({
    firstName: z.string().nullish(),
    lastName: z.string().nullish(),
  }),
  profile: z.object({
    languageInfo: z.object({
      primaryLanguage: z.string().nullish(),
      supportedLanguages: z.array(z.string()),
    }),
  }),
});

const directorySchema = z.object({
  errors: z.array(z.unknown()).optional(),
  data: z.object({
    searchProviders: z.object({
      providers: z.object({ providers: z.array(providerSchema) }),
    }),
  }),
});

export type Provider = {
  id: string;
  name: string;
  avatar: string | null;
  languages: string[];
};

function toProvider({ userInfo, userName, profile }: z.infer<typeof providerSchema>): Provider {
  const { primaryLanguage, supportedLanguages } = profile.languageInfo;
  const languages = primaryLanguage ? [primaryLanguage, ...supportedLanguages] : supportedLanguages;

  return {
    id: userInfo.firebaseUid,
    name:
      [userName.firstName?.trim(), userName.lastName?.trim()].filter(Boolean).join(' ') ||
      'Name unavailable',
    avatar: userInfo.avatar?.startsWith('https://') ? userInfo.avatar : null,
    languages: [...new Set(languages)].map((language) =>
      language
        .toLowerCase()
        .replaceAll('_', ' ')
        .replace(/\b[a-z]/g, (letter) => letter.toUpperCase()),
    ),
  };
}

export async function getProviders(
  signal: AbortSignal,
  samples: Provider[] = [],
): Promise<Provider[]> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'omit',
    body: JSON.stringify({ query, variables: { size: 6 - samples.length } }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]),
  });

  if (!response.ok) throw new Error('Provider request failed');

  const { data, errors } = directorySchema.parse(await response.json());
  if (errors?.length) throw new Error('Provider query failed');

  const results = data.searchProviders.providers.providers.map(toProvider);
  const [first, ...remaining] = samples;
  return first ? [first, ...results, ...remaining] : results;
}
