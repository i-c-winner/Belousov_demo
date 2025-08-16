import { render, screen } from '@testing-library/react';
import { Graph } from '@/components/graph/graph';
import * as echarts from 'echarts';

// Моки для next/navigation
jest.mock('next/navigation', () => ({
  useSearchParams: jest.fn(() => ({
    get: (param: string) => (param === 'mode' ? 'WEEKLY' : null),
  })),
  useParams: jest.fn(() => ({
    panelType: 'DEFAULT_PANEL',
  })),
}));

// Мок для getDateFromWeek
jest.mock('@/lib/graph/getDateFromWeek', () => ({
  getDateFromWeek: jest.fn((time, mode) => `Formatted Date for ${time} (${mode})`),
}));

const mockSetOption = jest.fn();
const mockDispose = jest.fn();
const mockEchartsInstance = {
  setOption: mockSetOption,
  dispose: mockDispose,
} as unknown as echarts.EChartsType;

jest.spyOn(echarts, 'init').mockReturnValue(mockEchartsInstance);

describe('Graph', () => {
  const mockPanelDataRows = [
    {
      time: '2023-W01',
      factValue: 10.5,
      planValue: 12.3,
      sumFactValue: 100,
      sumPlanValue: 120,
      trendValue: 5,
    },
    {
      time: '2023-W02',
      factValue: 15.2,
      planValue: 14.8,
      sumFactValue: 115.2,
      sumPlanValue: 134.8,
      trendValue: 6,
    },
    {
      time: '2023-W03',
      factValue: 0,
      planValue: 0,
      sumFactValue: 115.2,
      sumPlanValue: 134.8,
      trendValue: 0,
    },
  ];

  const defaultProps = {
    data: mockPanelDataRows,
    groupName: 'Тестовая Группа',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (echarts.init as jest.Mock).mockReturnValue(mockEchartsInstance);
  });

  it('renders groupName', () => {
    render(<Graph {...defaultProps} />);
    expect(screen.getByText(defaultProps.groupName)).toBeInTheDocument();
  });

  it('инициализирует echarts и вызывает setOption', () => {
    const { unmount } = render(<Graph {...defaultProps} />);
    expect(echarts.init).toHaveBeenCalledTimes(1);
    expect(mockSetOption).toHaveBeenCalledTimes(1);
    unmount();
    expect(mockDispose).toHaveBeenCalledTimes(1);
  });

  it('передает правильные данные и опции для DEFAULT_PANEL', () => {
    const { useParams } = jest.requireMock('next/navigation');
    (useParams as jest.Mock).mockReturnValue({ panelType: 'DEFAULT_PANEL' });

    render(<Graph {...defaultProps} />);

    const expectedLegendX = mockPanelDataRows.map((row) => row.time);
    const expectedFactValues = mockPanelDataRows.map((row) => parseFloat(row.factValue.toFixed(1)));
    const expectedPlanValues = mockPanelDataRows.map((row) => parseFloat(row.planValue.toFixed(1)));
    const expectedTrendValues = mockPanelDataRows.map((row) =>
      parseFloat(row.trendValue.toFixed(1))
    );

    const expectedOption = expect.objectContaining({
      xAxis: expect.objectContaining({ data: expectedLegendX }),
      series: expect.arrayContaining([
        expect.objectContaining({ name: 'Плановое значение', data: expectedPlanValues }),
        expect.objectContaining({ name: 'Фактическое значение', data: expectedFactValues }),
        expect.objectContaining({ name: 'Тренд', data: expectedTrendValues }),
      ]),
    });

    expect(mockSetOption).toHaveBeenCalledWith(expectedOption);
  });

  it('передает правильные данные и опции для LABOR_DATA', () => {
    const { useParams } = jest.requireMock('next/navigation');
    (useParams as jest.Mock).mockReturnValue({ panelType: 'LABOR_DATA' });

    render(<Graph {...defaultProps} />);

    const expectedSumFactValues = mockPanelDataRows.map((row) =>
      parseFloat(row.sumFactValue.toFixed(1))
    );
    const expectedSumPlanValues = mockPanelDataRows.map((row) =>
      parseFloat(row.sumPlanValue.toFixed(1))
    );

    const calledOption = mockSetOption.mock.calls[0][0];
    expect(calledOption.series).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'Суммарный факт', data: expectedSumFactValues }),
        expect.objectContaining({ name: 'Суммарный план', data: expectedSumPlanValues }),
      ])
    );
  });

  it('использует "Месяцы" как подпись оси при mode=MONTHLY', () => {
    const { useSearchParams } = jest.requireMock('next/navigation');
    (useSearchParams as jest.Mock).mockReturnValue({
      get: (param: string) => (param === 'mode' ? 'MONTHLY' : null),
    });

    render(<Graph {...defaultProps} />);
    const calledOption = mockSetOption.mock.calls[0][0];
    expect(calledOption.xAxis.name).toBe('Месяцы');
  });

  it('вызывает getDateFromWeek внутри tooltip formatter', () => {
    const { useSearchParams } = jest.requireMock('next/navigation');
    (useSearchParams as jest.Mock).mockReturnValue({
      get: (param: string) => (param === 'mode' ? 'WEEKLY' : null),
    });
    const { getDateFromWeek } = jest.requireMock('@/lib/graph/getDateFromWeek');
    render(<Graph {...defaultProps} />);
    const calledOption = mockSetOption.mock.calls[0][0];
    const tooltipFormatter = calledOption.tooltip.formatter;

    const mockTooltipParams = [
      { name: '2023-W01', seriesName: 'Плановое значение', value: 12.3, marker: '●' },
      { name: '2023-W01', seriesName: 'Фактическое значение', value: 10.5, marker: '●' },
    ];

    tooltipFormatter(mockTooltipParams);

    expect(getDateFromWeek).toHaveBeenCalledWith('2023-W01', 'WEEKLY');
  });
});
