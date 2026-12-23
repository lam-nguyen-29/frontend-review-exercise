import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { sampleProviders } from '../sampleProviders';
import { ProviderDirectory } from './ProviderDirectory';

afterEach(() => localStorage.clear());

const savedMenu = () => screen.getByRole('button', { name: /saved for later/i });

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

it('updates the saved count while keeping each provider independently selectable', async () => {
  const user = userEvent.setup();
  const request = mockApi().mockResolvedValue(Response.json(directory([anna, lin])));
  render(<ProviderDirectory />);
  const heart = (name: RegExp) => screen.getByRole('button', { name });

  await user.click(await screen.findByRole('button', { name: /save Lin Tran/i }));
  await user.click(heart(/save Anna Miller/i));
  expect(savedMenu()).toHaveAccessibleName('Saved for later (2)');
  await user.click(heart(/save Anna Miller/i));
  expect(heart(/save Anna Miller/i)).toHaveAttribute('aria-pressed', 'false');
  expect(heart(/save Lin Tran/i)).toHaveAttribute('aria-pressed', 'true');
  expect(savedMenu()).toHaveAccessibleName('Saved for later (1)');
  expect(request).toHaveBeenCalledTimes(1);
});

it('restores the saved provider when the directory order changes', async () => {
  const user = userEvent.setup();
  mockApi().mockImplementation(async () => Response.json(directory([])));
  const firstVisit = render(<ProviderDirectory samples={sampleProviders} />);
  const hearts = await screen.findAllByRole('button', { name: /save .+ for later/i });
  await user.click(hearts[1]!);
  firstVisit.unmount();

  render(<ProviderDirectory samples={[...sampleProviders].reverse()} />);
  const restored = await screen.findAllByRole('button', { name: /save .+ for later/i });
  expect(restored[0]).toHaveAttribute('aria-pressed', 'true');
  expect(restored[1]).toHaveAttribute('aria-pressed', 'false');
});

it('clears the saved selection across visits', async () => {
  const user = userEvent.setup();
  mockApi().mockImplementation(async () => Response.json(directory([anna, lin])));
  const visit = render(<ProviderDirectory />);
  await user.click(await screen.findByRole('button', { name: /save Anna Miller/i }));
  await user.click(screen.getByRole('button', { name: /save Lin Tran/i }));
  await user.click(savedMenu());
  await user.click(screen.getByRole('button', { name: 'Delete selection' }));
  expect(savedMenu()).toHaveAccessibleName('Saved for later (0)');
  visit.unmount();

  render(<ProviderDirectory />);
  expect(await screen.findAllByRole('button', { pressed: false })).toHaveLength(2);
});

it('sends only the remaining selection without making a request or clearing it', async () => {
  const user = userEvent.setup();
  const request = mockApi().mockResolvedValue(Response.json(directory([anna, lin])));
  render(<ProviderDirectory />);
  await user.click(await screen.findByRole('button', { name: /save Lin Tran/i }));
  await user.click(screen.getByRole('button', { name: /save Anna Miller/i }));
  await user.click(savedMenu());
  expect(screen.getByRole('link', { name: /Lin Tran/i })).toHaveAttribute('href', '#provider-b');
  await user.click(screen.getByRole('button', { name: 'Remove Anna Miller' }));
  await user.click(screen.getByRole('button', { name: 'Send selection' }));

  expect(screen.queryByRole('link', { name: /Anna Miller/i })).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Lin Tran/i })).toBeVisible();
  expect(screen.getByRole('status')).toHaveTextContent('1 provider selected.');
  expect(savedMenu()).toHaveAccessibleName('Saved for later (1)');
  expect(request).toHaveBeenCalledTimes(1);
});

it('offers an undo action after clearing a selection', async () => {
  const user = userEvent.setup();
  mockApi().mockImplementation(async () => Response.json(directory([lin])));
  render(<ProviderDirectory />);
  await user.click(await screen.findByRole('button', { name: /save Lin Tran/i }));
  await user.click(savedMenu());
  await user.click(screen.getByRole('button', { name: 'Delete selection' }));
  expect(screen.getByRole('button', { name: 'Undo' })).toBeVisible();
});

it('shows initials if a provider photo cannot be loaded', async () => {
  mockApi().mockResolvedValue(Response.json(directory([anna])));
  render(<ProviderDirectory />);
  const card = await screen.findByRole('article');
  const image = within(card).getByAltText('');
  expect(image).toHaveAttribute('src', anna.userInfo.avatar);
  fireEvent.error(image);
  expect(within(card).getByText('AM')).toBeVisible();
});

it('distinguishes a valid empty directory from a failed request', async () => {
  mockApi().mockResolvedValue(Response.json(directory([])));
  render(<ProviderDirectory />);

  expect(await screen.findByText(/no providers are available/i)).toBeVisible();
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it.each([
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
  const user = userEvent.setup();
  const request = mockApi()
    .mockResolvedValueOnce(failure())
    .mockResolvedValueOnce(Response.json(directory([lin])));

  render(<ProviderDirectory />);
  expect(await screen.findByRole('alert')).toHaveTextContent(/couldn’t load/i);
  expect(screen.queryByRole('article')).not.toBeInTheDocument();
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /try again/i }));

  expect(await screen.findByRole('heading', { name: 'Lin Tran' })).toBeVisible();

  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(request).toHaveBeenCalledTimes(2);
});

it('cancels a pending request when the directory is closed', () => {
  const request = mockApi().mockReturnValue(new Promise(() => {}));
  const { unmount } = render(<ProviderDirectory />);
  const signal = request.mock.calls[0]?.[1]?.signal;

  expect(signal?.aborted).toBe(false);
  unmount();
  expect(signal?.aborted).toBe(true);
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
