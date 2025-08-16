import { NextResponse } from 'next/server';
import { getBDUrl } from '@/servicies/url/getUrl';
import { ApolloClient, gql, HttpLink, InMemoryCache } from '@apollo/client';
import { logToFile } from '@/lib/logger';
import { cookies } from 'next/headers';

const GRAPHQL_ENDPOINT = getBDUrl();

/**
 * Пример простого POST API-маршрута в Next.js.
 * Принимает JSON в теле запроса и возвращает его вместе с подтверждением.
 * URL: /api/hello
 */
export async function POST(request: Request) {
  const getPanels = gql`
    query getPanels {
      getPanels {
        panelTitle
        panelType
      }
    }
  `;

  const httpLink = new HttpLink({
    uri: GRAPHQL_ENDPOINT,
  });
  const cookiesStore = await cookies();
  const accessTokenValue = cookiesStore.get('accessToken');
  const accessToken = accessTokenValue ? accessTokenValue.value : null;

  const client = new ApolloClient({
    link: httpLink,
    cache: new InMemoryCache(),
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });
  try {
    const { data, error } = await client.query({
      query: getPanels,
      fetchPolicy: 'network-only',
    });
    return NextResponse.json({
      data: data.getPanels,
    });
  } catch (error: any) {
    console.error('Ошибка при обработке POST-запроса:', error);
    logToFile(`Ошибка при обработке getPanels  ${error?.message}`);
    return NextResponse.json(
      { status: 'ошибка', message: 'Неверный формат данных или внутренняя ошибка сервера.' },
      { status: 400 }
    );
  }
}
