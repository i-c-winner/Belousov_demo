//@ts-nocheck
import Grid from '@mui/material/Grid2';
import dynamic from 'next/dynamic';
import { IBody } from '@/lib/graph/types';
import GraphWrapper from '@/components/graph/graphWrapper';
import { getBaseUrl } from '@/servicies/url/getUrl';
import { Typography } from '@mui/material';
import { getVersion } from '@/servicies/getVersion';

const fullUrl = getBaseUrl() + 'api/dashboards';

const LazyComponent = dynamic(() => {
  return import('../../../lib/modal/disabledModal');
});

export async function generateStaticParams() {
  return [
    { panelType: 'LABOR_DATA' },
    { panelType: 'PRODUCTIVITY_DATA' },
    { panelType: 'COMPLEX_DATA' },
  ];
}

/**
 * Страница с dashboards.
 * Компонент получает  params и SearchParams из URL
 * Из params получаем panelType
 * Данные загружаются на сервере   const panelSection = await dashboards(
 *     "getPanelSectionGroups",
 *     { panelType},
 *     "force-cache"
 *   );
 *
 * @returns {Promise<JSX.Element>}
 */
export default async function Page({ params, searchParams }: { params: any; searchParams: any }) {
  const { mode } = await searchParams;
  const { panelType } = await params;
  let body: IBody;
  body = {
    variables: { panelType },
    typeRequire: 'getPanelSectionGroups',
    typeResponse: 'PanelSectionGroupsResponse',
    gqlString: `query getPanelSectionGroups ($panelType: PanelType!) {
      getPanelSectionGroups(panelType: $panelType) {
        panelType
        sectionGroups {
        groupName
        sectionIds
        }
       }
      }
    `,
    method: 'query',
  };
  let panelSection;
  try {
    await fetch(fullUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })
      .then((res) => res.json())
      .then((res) => {
        panelSection = res.data;
      });
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw new Error('Unknown error');
  }

  // const panelSection = await getData({
  //   type: 'getPanelSectionGroups',
  //   variables: { panelType },
  // })
  //   .then((res: IResponseSuccess) => {
  //     const result = res.data as { [K in TResponseType]: TSectionGroups };
  //     return result;
  //   })
  //   .catch((error) => {
  //     console.error(error.message);
  //   });

  return (
    <Grid container>
      {panelSection?.getPanelSectionGroups &&
        panelSection.getPanelSectionGroups?.sectionGroups.map(
          (sectionGroup: any, index: number) => (
            <Grid key={index} size={6}>
              <GraphWrapper modeType={mode} sectionGroups={sectionGroup} panelType={panelType} />
            </Grid>
          )
        )}
      <LazyComponent />
      <Typography
        sx={{
          position: 'absolute',
          top: 0,
          color: 'white',
          right: '48%',
        }}
      >
        Версия: {getVersion()}
      </Typography>
    </Grid>
  );
}
