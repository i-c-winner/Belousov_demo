import { render, screen, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import Page from '../app/dashboards/[panelType]/page';

// Моки
jest.mock('@/servicies/url/getUrl', () => ({
  getBaseUrl: () => 'http://localhost:3000/',
}));

jest.mock('@/components/graph/graphWrapper', () => {
  return jest.fn(({ modeType, sectionGroups, panelType }) => (
    <div
      data-testid="mock-graph-wrapper"
      data-mode-type={modeType || 'undefined'}
      data-panel-type={panelType}
      data-section-group-name={sectionGroups?.groupName || 'N/A'}
    >
      Mock Graph Wrapper for {sectionGroups?.groupName || 'N/A'}
    </div>
  ));
});

jest.mock('@/lib/modal/disabledModal', () => {
  return jest.fn(() => <div data-testid="mock-lazy-component">Mock Lazy Component</div>);
});

// Мок fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;

describe('Dashboards Page Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('generateStaticParams', () => {
    it('should generate correct static params', async () => {
      const { generateStaticParams } = await import('../app/dashboards/[panelType]/page');
      const params = await generateStaticParams();

      expect(params).toEqual([
        { panelType: 'LABOR_DATA' },
        { panelType: 'PRODUCTIVITY_DATA' },
        { panelType: 'COMPLEX_DATA' },
      ]);
    });
  });

  describe('Page Component', () => {
    it('should render GraphWrapper components based on fetched section groups', async () => {
      const mockPanelSectionData = {
        data: {
          getPanelSectionGroups: {
            panelType: 'LABOR_DATA',
            sectionGroups: [
              {
                groupName: 'Group A',
                sectionIds: [1, 2, 3],
              },
              {
                groupName: 'Group B',
                sectionIds: [4, 5, 6],
              },
            ],
          },
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockPanelSectionData),
      });

      const mockParams = { panelType: 'LABOR_DATA' };
      const mockSearchParams = { mode: 'WEEKLY' };

      await act(async () => {
        render(await Page({ params: mockParams, searchParams: mockSearchParams }));
      });

      // Проверяем, что fetch был вызван с правильными параметрами
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/dashboards',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: expect.stringContaining('"variables":{"panelType":"LABOR_DATA"}'),
        })
      );

      // Проверяем, что GraphWrapper компоненты отрендерены
      const graphWrappers = screen.getAllByTestId('mock-graph-wrapper');
      expect(graphWrappers).toHaveLength(2);

      // Проверяем первый GraphWrapper
      expect(graphWrappers[0]).toHaveAttribute('data-mode-type', 'WEEKLY');
      expect(graphWrappers[0]).toHaveAttribute('data-panel-type', 'LABOR_DATA');
      expect(graphWrappers[0]).toHaveAttribute('data-section-group-name', 'Group A');

      // Проверяем второй GraphWrapper
      expect(graphWrappers[1]).toHaveAttribute('data-mode-type', 'WEEKLY');
      expect(graphWrappers[1]).toHaveAttribute('data-panel-type', 'LABOR_DATA');
      expect(graphWrappers[1]).toHaveAttribute('data-section-group-name', 'Group B');

      // Проверяем, что LazyComponent отрендерен
      expect(screen.getByTestId('mock-lazy-component')).toBeInTheDocument();
    });

    it('should render no GraphWrapper components if no section groups data is returned', async () => {
      const mockPanelSectionData = {
        data: {
          getPanelSectionGroups: {
            panelType: 'PRODUCTIVITY_DATA',
            sectionGroups: [],
          },
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockPanelSectionData),
      });

      const mockParams = { panelType: 'PRODUCTIVITY_DATA' };
      const mockSearchParams = { mode: 'MONTHLY' };

      await act(async () => {
        render(await Page({ params: mockParams, searchParams: mockSearchParams }));
      });

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(screen.queryAllByTestId('mock-graph-wrapper')).toHaveLength(0);
      expect(screen.getByTestId('mock-lazy-component')).toBeInTheDocument();
    });

    it('should render no GraphWrapper components if getPanelSectionGroups is null', async () => {
      const mockPanelSectionData = {
        data: {
          getPanelSectionGroups: null,
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockPanelSectionData),
      });

      const mockParams = { panelType: 'COMPLEX_DATA' };
      const mockSearchParams = { mode: 'WEEKLY' };

      await act(async () => {
        render(await Page({ params: mockParams, searchParams: mockSearchParams }));
      });

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(screen.queryAllByTestId('mock-graph-wrapper')).toHaveLength(0);
      expect(screen.getByTestId('mock-lazy-component')).toBeInTheDocument();
    });

    it('should handle fetch error and throw error', async () => {
      const mockError = new Error('Network error');
      mockFetch.mockRejectedValueOnce(mockError);

      const mockParams = { panelType: 'LABOR_DATA' };
      const mockSearchParams = { mode: 'WEEKLY' };

      await expect(Page({ params: mockParams, searchParams: mockSearchParams })).rejects.toThrow(
        'Network error'
      );
    });

    it('should handle unknown error and throw generic error', async () => {
      mockFetch.mockRejectedValueOnce('Unknown error type');

      const mockParams = { panelType: 'LABOR_DATA' };
      const mockSearchParams = { mode: 'WEEKLY' };

      await expect(Page({ params: mockParams, searchParams: mockSearchParams })).rejects.toThrow(
        'Unknown error'
      );
    });

    it('should handle different panel types correctly', async () => {
      const mockPanelSectionData = {
        data: {
          getPanelSectionGroups: {
            panelType: 'PRODUCTIVITY_DATA',
            sectionGroups: [
              {
                groupName: 'Productivity Group',
                sectionIds: [10, 11, 12],
              },
            ],
          },
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockPanelSectionData),
      });

      const mockParams = { panelType: 'PRODUCTIVITY_DATA' };
      const mockSearchParams = { mode: 'MONTHLY' };

      await act(async () => {
        render(await Page({ params: mockParams, searchParams: mockSearchParams }));
      });

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/dashboards',
        expect.objectContaining({
          body: expect.stringContaining('"variables":{"panelType":"PRODUCTIVITY_DATA"}'),
        })
      );

      const graphWrappers = screen.getAllByTestId('mock-graph-wrapper');
      expect(graphWrappers).toHaveLength(1);
      expect(graphWrappers[0]).toHaveAttribute('data-mode-type', 'MONTHLY');
      expect(graphWrappers[0]).toHaveAttribute('data-panel-type', 'PRODUCTIVITY_DATA');
      expect(graphWrappers[0]).toHaveAttribute('data-section-group-name', 'Productivity Group');
    });

    it('should handle multiple section groups with different data', async () => {
      const mockPanelSectionData = {
        data: {
          getPanelSectionGroups: {
            panelType: 'COMPLEX_DATA',
            sectionGroups: [
              {
                groupName: 'Complex Group 1',
                sectionIds: [1, 2],
              },
              {
                groupName: 'Complex Group 2',
                sectionIds: [3, 4, 5],
              },
              {
                groupName: 'Complex Group 3',
                sectionIds: [6],
              },
            ],
          },
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockPanelSectionData),
      });

      const mockParams = { panelType: 'COMPLEX_DATA' };
      const mockSearchParams = { mode: 'WEEKLY' };

      await act(async () => {
        render(await Page({ params: mockParams, searchParams: mockSearchParams }));
      });

      const graphWrappers = screen.getAllByTestId('mock-graph-wrapper');
      expect(graphWrappers).toHaveLength(3);

      // Проверяем все GraphWrapper компоненты
      expect(graphWrappers[0]).toHaveAttribute('data-section-group-name', 'Complex Group 1');
      expect(graphWrappers[1]).toHaveAttribute('data-section-group-name', 'Complex Group 2');
      expect(graphWrappers[2]).toHaveAttribute('data-section-group-name', 'Complex Group 3');

      // Проверяем, что все имеют правильные атрибуты
      graphWrappers.forEach((wrapper) => {
        expect(wrapper).toHaveAttribute('data-mode-type', 'WEEKLY');
        expect(wrapper).toHaveAttribute('data-panel-type', 'COMPLEX_DATA');
      });
    });

    it('should handle empty searchParams mode', async () => {
      const mockPanelSectionData = {
        data: {
          getPanelSectionGroups: {
            panelType: 'LABOR_DATA',
            sectionGroups: [
              {
                groupName: 'Test Group',
                sectionIds: [1, 2, 3],
              },
            ],
          },
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockPanelSectionData),
      });

      const mockParams = { panelType: 'LABOR_DATA' };
      const mockSearchParams = {};

      await act(async () => {
        render(await Page({ params: mockParams, searchParams: mockSearchParams }));
      });

      const graphWrappers = screen.getAllByTestId('mock-graph-wrapper');
      expect(graphWrappers).toHaveLength(1);
      expect(graphWrappers[0]).toHaveAttribute('data-mode-type', 'undefined');
    });
  });
});
