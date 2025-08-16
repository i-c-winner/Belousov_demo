import { NextRequest, NextResponse } from 'next/server';
import { clearLogFile, logToFile } from '@/lib/logger';
import { ApolloClient, gql, HttpLink, InMemoryCache } from '@apollo/client';
import fetch from 'cross-fetch';
import { getBDUrl } from '@/servicies/url/getUrl';

const GRAPHQL_ENPOINT = getBDUrl();

export async function POST(request: NextRequest) {
  const client = new ApolloClient({
    link: new HttpLink({
      uri: GRAPHQL_ENPOINT,
      fetch,
      headers: {
        contentType: 'application/json',
      },
    }),
    cache: new InMemoryCache(),
  });

  const getUsers = gql`
    query getUsers {
      getUsers {
        userId
        userName
      }
    }
  `;
  clearLogFile();
  logToFile('GetUsers is loaded');
  try {
    const { data } = await client.query({
      query: getUsers,
      fetchPolicy: 'network-only',
    });
    logToFile(`Список пользователей получен. Имя к примеру: ${data.getUsers[10].userName}`);
    return NextResponse.json({
      message: 'getUsers is Workind',
      data,
    });
  } catch (error: unknown) {
    return NextResponse.json({
      message: 'getUsers is not Workind',
      error: error,
    });
  }
}
