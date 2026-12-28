import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    }) as unknown as typeof fetch;
  });

  it('renders the clip form', async () => {
    render(<App />);

    expect(await screen.findByPlaceholderText('Title')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('URL')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Category')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Description')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Comment')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('tag')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeInTheDocument();
  });

  it.each([
    { input: '', expected: [] },
    { input: '  \n\n\t', expected: [] },
    { input: '\nJavaScript\n\n web development \n\nTypeScript\n', expected: ['JavaScript', 'web development', 'TypeScript'] },
    { input: 'one\ntwo', expected: ['one', 'two'] },
  ])('submits only nonempty tags ($input)', async ({ input, expected }) => {
    const request = vi.mocked(global.fetch);
    request.mockResolvedValue({ ok: false } as Response);

    render(<App />);

    fireEvent.change(await screen.findByPlaceholderText('Title'), { target: { value: 'Example' } });
    fireEvent.change(screen.getByPlaceholderText('URL'), { target: { value: 'https://example.com' } });
    fireEvent.change(screen.getByPlaceholderText('Category'), { target: { value: 'Example' } });
    fireEvent.change(screen.getByPlaceholderText('tag'), { target: { value: input } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(request).toHaveBeenCalledWith('/api/post', expect.objectContaining({
        method: 'POST',
        body: expect.any(String),
      }));
    });
    const [, options] = request.mock.calls.find(([url]) => url === '/api/post')!;
    expect(JSON.parse(options!.body as string).tag).toEqual(expected);
  });
});
