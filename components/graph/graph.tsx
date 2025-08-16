'use client';
import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { EChartsType } from 'echarts';
import { Box } from '@mui/system';
import { Typography } from '@mui/material';
import { getDateFromWeek } from '@/lib/graph/getDateFromWeek';
import { useParams, useSearchParams } from 'next/navigation';
import './index.scss';

type TValues = {
  factValue: number;
  planValue: number;
  sumFactValue: number;
  sumPlanValue: number;
  trendValue: number;
  time: string;
};

type TAccumVal = {
  factValue: number[];
  planValue: number[];
  sumFactValue: number[];
  sumPlanValue: number[];
  trendValue: number[];
};

// const parser = new DOMParser();

/**
 * Компонент ренедерит конкретный dashboard
 * @param props :  {data: {
 *     getPanelData: {
 *       rows: {
 *         time: string,
 *         factValue: number,
 *         planValue: number,
 *
 *       }[]
 *     }}
 * @constructor
 */
function Graph(props: { data: TValues[]; groupName: string }) {
  const searchParams = useSearchParams().get('mode') as 'MONTHLY' | 'WEEKLY';
  const params = useParams().panelType;
  const refContainer = useRef<HTMLDivElement | null>(null);
  const myChart = useRef<EChartsType | null>(null);
  const legendName = searchParams === 'MONTHLY' ? 'Месяцы' : 'Недели';

  function getTooltip(paramsTooltip: any) {
    const container = document.createElement('div');
    container.setAttribute('class', 'tooltip');
    paramsTooltip.forEach((element: any) => {
      const row = document.createElement('div');
      const markerBox = document.createElement('div');
      row.setAttribute('class', 'tooltip__row');
      markerBox.setAttribute('class', 'tooltip__marker-box');
      markerBox.insertAdjacentHTML('afterbegin', `<span>${element.seriesName}</span>`);
      markerBox.insertAdjacentHTML('afterbegin', element.marker);
      row.appendChild(markerBox);
      row.insertAdjacentHTML('beforeend', `<span>${element.value}</span>`);
      container.appendChild(row);
    });
    const title = paramsTooltip[0]?.name
      ? getDateFromWeek(paramsTooltip[0].name, searchParams)
      : '';
    container.insertAdjacentHTML('afterbegin', title);
    return container;
  }

  function getGraphsType() {
    if (params === 'LABOR_DATA') {
      return 'bar';
    }
    return 'line';
  }

  useEffect(() => {
    const legendX = props.data.reduce((accum: string[], element: TValues) => {
      accum.push(element.time);
      return accum;
    }, []);
    const values: TAccumVal = {
      factValue: [],
      planValue: [],
      sumPlanValue: [],
      sumFactValue: [],
      trendValue: [],
    };
    props.data.forEach((element: TValues) => {
      values.factValue.push(!element.factValue ? 0 : parseFloat(element.factValue.toFixed(1)));
      values.planValue.push(!element.planValue ? 0 : parseFloat(element.planValue.toFixed(1)));
      values.sumFactValue.push(
        !element.sumFactValue ? 0 : parseFloat(element.sumFactValue.toFixed(1))
      );
      values.sumPlanValue.push(
        !element.sumPlanValue ? 0 : parseFloat(element.sumPlanValue.toFixed(1))
      );
      values.trendValue.push(!element.trendValue ? 0 : parseFloat(element.trendValue.toFixed(1)));
    });

    const baseData = [
      {
        name: 'Плановое значение',
        data: values.planValue,
        type: getGraphsType(),
      },
      {
        name: 'Фактическое значение',
        data: values.factValue,
        type: 'bar',
      },
    ];
    const additionData: {
      name: string;
      data: number[];
      type: string;
    }[] = [];
    switch (params) {
      case 'LABOR_DATA': {
        additionData.push({
          name: 'Суммарный факт',
          data: values.sumFactValue,
          type: 'line',
        });
        additionData.push({
          name: 'Суммарный план',
          data: values.sumPlanValue,
          type: 'line',
        });
        break;
      }
      default: {
        additionData.push({
          name: 'Тренд',
          data: values.trendValue,
          type: 'line',
        });
        break;
      }
    }
    const seriesData = [...baseData, ...additionData];
    const option = {
      grid: {
        top: '5%',
        bottom: '20%',
      },
      tooltip: {
        trigger: 'axis',
        formatter: (paramsTooltip: any) => {
          return getTooltip(paramsTooltip);
        },
        axisPointer: {
          type: 'cross',
          label: {
            show: true,
            backgroundColor: '#283b56',
          },
        },
      },
      xAxis: {
        type: 'category',
        data: legendX,
        name: legendName,
      },
      nameTextStyle: {
        color: 'grey',
        fontSize: '15px',
        fontWeight: 'bold',
      },
      yAxis: {
        name: '',
        type: 'value',
      },
      series: seriesData,
    };
    if (!refContainer.current || myChart.current) return;
    myChart.current = echarts.init(refContainer.current, {}, { renderer: 'canvas' });
    myChart.current.setOption(option);
    return () => {
      if (myChart.current) {
        myChart.current.dispose();
        myChart.current = null;
      }
    };
  }, [props]);
  return (
    <Box className="dashboard">
      <Typography className="text text_title" variant="subtitle1">
        {props.groupName}
      </Typography>
      <div id="chart-container" className="chart-container" ref={refContainer}></div>
    </Box>
  );
}
export { Graph };
