import { render } from '@testing-library/react';
import GraphWrapper from '@/components/graph/graphWrapper';
import { Graph } from '@/components/graph/graph';

jest.mock('@/components/graph/graph', () => ({
  Graph: jest.fn(() => null),
}));

// Мок для getBaseUrl
jest.mock('@/servicies/url/getUrl', () => ({
  getBaseUrl: () => 'http://localhost:3000/',
}));

describe('GraphWrapper', () => {
  const mockProps = {
    panelType: 'examplePanel',
    sectionGroups: {
      groupName: 'Example Group',
      sectionIds: [1, 2, 3],
    },
    modeType: 'WEEKLY' as 'WEEKLY' | 'MONTHLY',
  };

  const mockRows = [
    { time: '2023-W01', factValue: 10, planValue: 12, sumFactValue: 100, sumPlanValue: 120, trendValue: 5 },
    { time: '2023-W02', factValue: 15, planValue: 14, sumFactValue: 115, sumPlanValue: 134, trendValue: 6 },
  ];

  const mockApiResponse = {
    data: {
      getPanelData: {
        rows: mockRows,
      },
    },
  };

  const mockFetch = jest.fn();
  global.fetch = mockFetch;

  beforeEach(() => {
    jest.clearAllMocks();
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockApiResponse),
    });
  });

  it('вызывает fetch с правильными параметрами', async () => {
    await GraphWrapper(mockProps);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3000/api/dashboards',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: expect.any(String),
      })
    );
    // Проверяем, что body содержит нужные переменные
    const body = JSON.parse((mockFetch.mock.calls[0][1] as any).body);
    expect(body.variables).toEqual({
      modeType: mockProps.modeType,
      panelType: mockProps.panelType,
      sectionIds: mockProps.sectionGroups.sectionIds,
    });
  });

  it('рендерит Graph с правильными данными и groupName', async () => {
    const element = await GraphWrapper(mockProps);
    render(element);
    expect(Graph).toHaveBeenCalledTimes(1);
    expect(Graph).toHaveBeenCalledWith(
      {
        data: mockRows,
        groupName: mockProps.sectionGroups.groupName,
      },
      undefined
    );
  });

  it('корректно обрабатывает ошибку fetch', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network error'));
    await expect(GraphWrapper(mockProps)).rejects.toThrow('Network error');
  });
});
