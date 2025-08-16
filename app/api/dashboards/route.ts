import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getBDUrl } from '@/servicies/url/getUrl';
import { ApolloClient, gql, HttpLink, InMemoryCache } from '@apollo/client';

const GRAPHQL_ENDPOINT = getBDUrl();

/**
 * Обработчик POST запросов длы получения данных для dashboards
 * @param request
 * @returns JSON  ответ
 */

export async function POST(request: Request) {
  const cookiesStore = await cookies();
  const body = await request.json();
  const accessTokenValue = cookiesStore.get('accessToken');
  const accessToken = accessTokenValue ? accessTokenValue.value : null;
  const httpLink = new HttpLink({
    uri: GRAPHQL_ENDPOINT,
    headers: {
      'Content-Type': 'application/json',
      authorization: `Bearer ${accessToken}`,
    },
  });
  const client = new ApolloClient({
    link: httpLink,
    cache: new InMemoryCache(),
  });
  try {
    const dashboards = gql(body.gqlString);
    const result =
      body.method === 'query'
        ? client.query({
            query: dashboards,
            variables: body.variables,
          })
        : client.mutate({
            mutation: dashboards,
            variables: body.variables,
          });
    const { data } = await result;
    if (body.typeResponse === data[body.typeRequire].__typename) {
      return NextResponse.json({
        error: false,
        data: data,
      });
    } else {
      throw new Error(data.type.errorType || 'unknown error');
    }
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(error.message);
    } else {
      throw new Error('Unknown error');
    }
  }
}
