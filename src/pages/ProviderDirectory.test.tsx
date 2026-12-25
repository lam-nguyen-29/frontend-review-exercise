import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { sampleProviders } from '../sampleProviders';
import { ProviderDirectory } from './ProviderDirectory';

const anna = {
  userInfo: { firebaseUid: 'a', avatar: 'https://example.com/anna.jpg' },
  userName: { firstName: 'Anna', lastName: 'Miller' },
  profile: {
    languageInfo: {
      primaryLanguage: 'SWISS_GERMAN',
      supportedLanguages: ['ENGLISH', 'SWISS_GERMAN'],
    },
  },
};

const lin = {
  userInfo: { firebaseUid: 'b', avatar: null },
  userName: { firstName: 'Lin', lastName: 'Tran' },
  profile: { languageInfo: { primaryLanguage: null, supportedLanguages: [] } },
};

function directory(providers: unknown[]) {
  return { data: { searchProviders: { providers: { providers } } } };
}

function mockApi() {
  const request = vi.fn<typeof fetch>();
  vi.stubGlobal('fetch', request);
  return request;
}

it('loads the public directory and presents each provider with their own languages', async () => {
  const request = mockApi().mockResolvedValue(Response.json(directory([anna, lin])));
  render(<ProviderDirectory />);

  expect(screen.getByRole('status')).toHaveTextContent('Loading providers');
  const [first, second] = await screen.findAllByRole('article');
  expect(within(first!).getByRole('heading')).toHaveTextContent('Anna Miller');
  expect(within(first!).getByText('Swiss German, English')).toBeVisible();
  expect(within(second!).getByRole('heading')).toHaveTextContent('Lin Tran');
  expect(within(second!).queryByRole('paragraph')).not.toBeInTheDocument();
  expect(within(second!).getByText('LT')).toBeVisible();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();

  expect(request).toHaveBeenCalledWith(
    expect.any(String),
    expect.objectContaining({ method: 'POST', credentials: 'omit' }),
  );
});

it('keeps the forest decorative regardless of the number of results', async () => {
  mockApi().mockResolvedValue(Response.json(directory([lin])));
  render(<ProviderDirectory />);
  const banner = screen.getByRole('banner');
  expect(await screen.findByRole('article')).toBeVisible();
  expect(within(banner).queryByRole('link')).not.toBeInTheDocument();
  expect(banner).not.toHaveTextContent('Lin Tran');
});

it('keeps the loaded directory in place while a visitor pauses and resumes the forest', async () => {
  const user = userEvent.setup();
  const request = mockApi().mockResolvedValue(Response.json(directory([lin])));
  render(<ProviderDirectory />);
  const provider = await screen.findByRole('article');

  await user.click(screen.getByRole('button', { name: 'Pause forest animation' }));
  expect(screen.getByRole('button', { name: 'Resume forest animation' })).toHaveFocus();
  await user.keyboard('{Enter}');

  expect(screen.getByRole('button', { name: 'Pause forest animation' })).toHaveFocus();
  expect(screen.getByRole('article')).toBe(provider);
  expect(request).toHaveBeenCalledTimes(1);
});

it('falls back to initials only for the provider whose photo failed', async () => {
  const secondPhoto = {
    ...lin,
    userInfo: { firebaseUid: 'b', avatar: 'https://example.com/lin.jpg' },
  };
  mockApi().mockResolvedValue(Response.json(directory([anna, secondPhoto])));
  render(<ProviderDirectory />);

  const [first, second] = await screen.findAllByRole('article');
  const image = within(first!).getByAltText('');
  expect(image).toHaveAttribute('src', anna.userInfo.avatar);
  fireEvent.error(image);

  expect(within(first!).getByText('AM')).toBeVisible();
  expect(within(second!).getByAltText('')).toHaveAttribute('src', secondPhoto.userInfo.avatar);
});

it('distinguishes a valid empty directory from a failed request', async () => {
  mockApi().mockResolvedValue(Response.json(directory([])));
  render(<ProviderDirectory />);

  expect(await screen.findByText(/no providers are available/i)).toBeVisible();
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it.each([
  ['a network failure', () => Promise.reject(new TypeError('Failed to fetch'))],
  ['a server failure', () => new Response(null, { status: 503 })],
  [
    'GraphQL errors even with partial results',
    () =>
      Response.json({
        ...directory([anna]),
        errors: [{ message: 'Field unavailable' }],
      }),
  ],
  ['an invalid provider', () => Response.json(directory([{ userInfo: null }]))],
] as const)('lets the user retry after %s', async (_, failure) => {
  const log = vi.spyOn(console, 'error').mockImplementationOnce(() => {});
  const user = userEvent.setup();
  const request = mockApi()
    .mockImplementationOnce(async () => failure())
    .mockResolvedValueOnce(Response.json(directory([lin])));

  render(<ProviderDirectory />);
  expect(await screen.findByRole('alert')).toHaveTextContent(/couldn’t load/i);
  expect(screen.queryByRole('article')).not.toBeInTheDocument();
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /try again/i }));

  expect(await screen.findByRole('heading', { name: 'Lin Tran' })).toBeVisible();

  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(request).toHaveBeenCalledTimes(2);
  expect(log).toHaveBeenCalledTimes(1);
  expect(log).toHaveBeenCalledWith('[Monitoring]', {
    operation: 'load_providers',
    errorType: expect.any(String),
  });
});

it('keeps the four directory results in order between the sample profiles', async () => {
  const results = ['Lin', 'Emma', 'Daniel', 'Rosa'].map((firstName) => ({
    ...lin,
    userInfo: { firebaseUid: firstName, avatar: null },
    userName: { firstName, lastName: 'Tran' },
  }));
  const request = mockApi().mockResolvedValue(Response.json(directory(results)));
  render(<ProviderDirectory samples={sampleProviders} />);

  const cards = await screen.findAllByRole('article');
  expect(cards.map((card) => within(card).getByRole('heading').textContent)).toEqual([
    'Anna Miller',
    'Lin Tran',
    'Emma Tran',
    'Daniel Tran',
    'Rosa Tran',
    'Anna Miller',
  ]);
  expect(within(cards[0]!).getByText('French')).toBeVisible();
  expect(within(cards[5]!).getByText('German')).toBeVisible();
  expect(JSON.parse(String(request.mock.calls[0]?.[1]?.body)).variables.size).toBe(4);
});

afterEach(() => {
  localStorage.clear();
});

const savedMenu = () => screen.getByRole('button', { name: /saved for later/i });

async function openDirectory() {
  const user = userEvent.setup();
  mockApi().mockImplementation(async () => Response.json(directory([anna, lin])));
  const visit = render(<ProviderDirectory />);
  const [first, second] = await screen.findAllByRole('button', { name: /save .+ for later/i });
  return { user, visit, annaHeart: first!, linHeart: second! };
}

it('updates the count while keeping each heart independently selectable', async () => {
  const { user, annaHeart, linHeart } = await openDirectory();
  await user.click(annaHeart);
  await user.click(linHeart);
  expect(savedMenu()).toHaveAccessibleName('Saved for later (2)');

  await user.click(annaHeart);
  expect(annaHeart).toHaveAttribute('aria-pressed', 'false');
  expect(linHeart).toHaveAttribute('aria-pressed', 'true');
  expect(savedMenu()).toHaveAccessibleName('Saved for later (1)');
});

it('restores the saved provider when the directory order changes', async () => {
  const user = userEvent.setup();
  mockApi().mockImplementation(async () => Response.json(directory([])));
  const visit = render(<ProviderDirectory samples={sampleProviders} />);
  const hearts = await screen.findAllByRole('button', { name: /save .+ for later/i });
  await user.click(hearts[1]!);
  visit.unmount();

  render(<ProviderDirectory samples={[...sampleProviders].reverse()} />);
  const restored = await screen.findAllByRole('button', { name: /save .+ for later/i });
  expect(restored[0]).toHaveAttribute('aria-pressed', 'true');
  expect(restored[1]).toHaveAttribute('aria-pressed', 'false');
});

it('clears the selection across visits', async () => {
  const { user, visit, annaHeart, linHeart } = await openDirectory();
  await user.click(annaHeart);
  await user.click(linHeart);
  await user.click(savedMenu());
  await user.click(screen.getByRole('button', { name: 'Delete selection' }));
  expect(savedMenu()).toHaveAccessibleName('Saved for later (0)');
  visit.unmount();

  render(<ProviderDirectory />);
  expect(await screen.findAllByRole('button', { pressed: false })).toHaveLength(2);
});

it('keeps saved providers available if the directory fails on a return visit', async () => {
  const { user, visit, linHeart } = await openDirectory();
  await user.click(linHeart);
  visit.unmount();
  vi.spyOn(console, 'error').mockImplementationOnce(() => {});
  mockApi().mockResolvedValue(new Response(null, { status: 503 }));

  render(<ProviderDirectory />);
  await screen.findByRole('alert');
  await user.click(savedMenu());
  const menu = screen.getByRole('region', { name: 'Saved providers' });
  expect(within(menu).getByText('Lin Tran')).toBeVisible();
  await user.click(within(menu).getByRole('button', { name: 'Remove Lin Tran' }));
  expect(savedMenu()).toHaveAccessibleName('Saved for later (0)');
});

it('keeps the heart unchanged and reports a failed save', async () => {
  const { user, annaHeart } = await openDirectory();
  const log = vi.spyOn(console, 'error').mockImplementationOnce(() => {});
  vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
    throw new DOMException('Storage full', 'QuotaExceededError');
  });
  await user.click(annaHeart);
  expect(screen.getByRole('alert')).toHaveTextContent(/couldn’t save/i);
  expect(annaHeart).toHaveAttribute('aria-pressed', 'false');
  expect(savedMenu()).toHaveAccessibleName('Saved for later (0)');
  expect(log).toHaveBeenCalledWith('[Monitoring]', {
    operation: 'update_favorites',
    errorType: 'QuotaExceededError',
  });
});

it('offers Undo after deleting the selection', async () => {
  const { user, linHeart } = await openDirectory();
  await user.click(linHeart);
  await user.click(savedMenu());
  await user.click(screen.getByRole('button', { name: 'Delete selection' }));
  expect(screen.getByRole('button', { name: 'Undo' })).toBeVisible();
});

it('removes the selected provider from the saved list', async () => {
  const { user, annaHeart, linHeart } = await openDirectory();
  await user.click(annaHeart);
  await user.click(linHeart);
  await user.click(savedMenu());
  await user.click(screen.getByRole('button', { name: 'Remove Lin Tran' }));
  expect(savedMenu()).toHaveAccessibleName('Saved for later (1)');
});
