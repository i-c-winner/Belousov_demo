import { IBody } from '@/lib/graph/types';
import { Graph } from '@/components/graph/graph';
import { getBaseUrl } from '@/servicies/url/getUrl';

type TValues = {
  factValue: number;
  planValue: number;
  sumFactValue: number;
  sumPlanValue: number;
  trendValue: number;
  time: string;
};

/**
 * Получение данных с помощью fetch - getGraph("getPanelData", {
 *     modeType: props.modeType,
 *     panelType: props.panelType,
 *     sectionIds: props.sectionGroup.sectionIds
 *   }, "force-cache")
 *  Компонент введен как обертка что бы получить данный на сервере,
 *  а данные уже использовать в дочернем CSR компоненте
 * @param props :  {
 *   panelType: string,
 *   sectionGroups: {
 *   groupName: string
 *   sectionIds: number[]
 *   },
 *   modeType: "WEEKLY"|"MONTHLY",
 *  }
 * @return Promise<React.JSX.Element>
 */
export default async function GraphWrapper(props: {
  panelType: string;
  sectionGroups: {
    groupName: string;
    sectionIds: number[];
  };
  modeType: 'WEEKLY' | 'MONTHLY';
}) {
  // const cookiesStore = await cookies();
  // const token=cookiesStore.get('token')!.value||""
  // const myToken= JSON.parse(token)
  const myToken = ' ';

  let body: IBody;
  body = {
    variables: {
      modeType: props.modeType,
      panelType: props.panelType,
      sectionIds: props.sectionGroups.sectionIds,
    },
    typeResponse: 'PanelData',
    gqlString: `
    query getPanelData($modeType: ModeType!, $panelType: PanelType!, $sectionIds: [Int]!)
      { getPanelData(modeType: $modeType, panelType: $panelType, sectionIds: $sectionIds) {
      __typename
      panelType
      modeType
      rows{
      factValue
      planValue
      sumFactValue
      sumPlanValue
      time
      trendValue
      }
      sectionIds
      valueLabels{
      factValue
      planValue
      sumFactValue
      sumPlanValue
      trendValue
      }
        }
      }
      `,
    method: 'query',
    typeRequire: 'getPanelData',
  };

  const baseUrl = getBaseUrl();
  const fullUrl = `${baseUrl}api/dashboards`;
  let value: TValues[];

  value = [];
  try {
    await fetch(fullUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })
      .then((res) => res.json())
      .then(
        (res: {
          data: {
            getPanelData: {
              __typename: 'PanelData';
              panelType: 'PRODUCTIVITY_DATA' | 'LABOR_DATA' | 'COMPLEX_DATA';
              modeType: 'MONTLY' | 'WEEKLY';
              rows: TValues[];
            };
          };
        }) => {
          value = res.data.getPanelData.rows;
        }
      )
      .catch((error: unknown) => {
        if (error instanceof Error) {
          throw new Error(error.message);
        } else {
          throw new Error('Unknown error');
        }
      });
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    } else {
      throw new Error('Unknown error');
    }
  }

  return <Graph data={value} groupName={props.sectionGroups.groupName} />;
}
