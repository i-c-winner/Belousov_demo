// api/page.test.tsx
import { act, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Page from '../app/enterPage/page';

// Моки
jest.mock('@/servicies/url/getUrl', () => ({
  getBaseUrl: () => 'http://localhost:3000/',
}));

// Мок fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;
jest.mock('next/navigation', () => ({
  redirect: jest.fn(),
}));
jest.mock('@/components/UI/myButton', () => ({
  MyButton: jest.fn(({ text, path, openModal, classes, variant }) => (
    <button
      data-testid="mock-my-button"
      data-text={text}
      data-path={path}
      data-open-modal={openModal}
      data-classes={classes}
      data-variant={variant}
    >
      {text}
    </button>
  )),
}));

jest.mock('../lib/modal/disabledModal', () => {
  return jest.fn(() => <div data-testid="mock-lazy-component">Mock Lazy Component</div>);
});

describe('Page Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render buttons based on fetched panel data', async () => {
    const mockPanelsData = {
      data: [
        { panelType: 'COMPLEX_DATA', id: '1' },
        { panelType: 'PRODUCTIVITY_DATA', id: '2' },
        { panelType: 'LABOR_DATA', id: '3' },
      ],
    };
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockPanelsData),
    });

    await act(async () => {
      render(await Page());
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3000/api/getPanels',
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: '{}',
        cache: 'no-store',
      })
    );

    const buttons = screen.getAllByTestId('mock-my-button');
    expect(buttons).toHaveLength(mockPanelsData.data.length);

    expect(buttons[0]).toHaveTextContent('OEE');
    expect(buttons[0]).toHaveAttribute('data-path', '/dashboards/COMPLEX_DATA?mode=MONTHLY');

    expect(buttons[1]).toHaveTextContent('Продуктивность');
    expect(buttons[1]).toHaveAttribute('data-path', '/dashboards/PRODUCTIVITY_DATA?mode=MONTHLY');

    expect(buttons[2]).toHaveTextContent('Трудоемкость');
    expect(buttons[2]).toHaveAttribute('data-path', '/dashboards/LABOR_DATA?mode=MONTHLY');

    expect(screen.getByTestId('mock-lazy-component')).toBeInTheDocument();
  });

  it('should handle data fetch error gracefully and throw error', async () => {
    const errorMessage = 'Failed to fetch panels data';
    mockFetch.mockRejectedValueOnce(new Error(errorMessage));

    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    await expect(Page()).rejects.toThrow('Failed to load panels: Failed to fetch panels data');

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3000/api/getPanels',
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: '{}',
        cache: 'no-store',
      })
    );

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Error fetching panel data for /enterPage:',
      expect.any(Error)
    );

    consoleErrorSpy.mockRestore();
  });

  it('should render no buttons if no panel data is returned', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          data: [],
        }),
    });

    await act(async () => {
      render(await Page());
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(screen.queryAllByTestId('mock-my-button')).toHaveLength(0);
    expect(screen.getByTestId('mock-lazy-component')).toBeInTheDocument();
  });
});
