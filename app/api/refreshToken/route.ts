import { NextResponse } from 'next/server';
import { getBaseUrl } from '@/servicies/url/getUrl';
import { logToFile } from '@/lib/logger';
import { cookies } from 'next/headers';
import { ApolloClient, gql, HttpLink, InMemoryCache } from '@apollo/client';

const GRAPHQL_ENDPOINT = getBaseUrl();
const refreshTokenRequest = gql(`
  mutation refreshTokens($refreshToken: String!){
    refreshTokens (refreshToken: $refreshToken) {
      __typename
      ... on RefreshTokensSuccess {
        accessToken
        refreshToken
        userId
        sessionId
      }
      ... on RefreshTokensError {
        error
        errorType
      }
    }
  }
`);
const httpLink = new HttpLink({
  uri: GRAPHQL_ENDPOINT,
  fetch: fetch,
  headers: {
    'Content-Type': 'application/json',
  },
});

const client = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
});

export async function POST(req: Request) {
  const cookiesStore = await cookies();
  const refreshToken = cookiesStore.get('refreshToken')?.value;

  if (!refreshToken) {
    logToFile('Не найден токен обновления в cookies при попытке обновления токена.');
    return NextResponse.json(
      {
        error: true,
        message: 'Токен обновления недоступен.',
      },
      { status: 401 }
    );
  }

  try {
    const { data, errors } = await client.mutate({
      mutation: refreshTokenRequest,
      variables: {
        refreshToken: refreshToken,
      },
      fetchPolicy: 'no-cache',
    });

    if (data.refreshTokens.__typename === 'RefreshTokensSuccess') {
      logToFile('Токены обновлены');
      cookiesStore.set('accessToken', data.refreshTokens.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        sameSite: 'lax',
      });
      cookiesStore.set('refreshToken', data.refreshTokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        sameSite: 'lax',
      });
      return NextResponse.json({
        message: 'refresh token success',
        error: false,
        data: {
          accessToken: data.refreshTokens.accessToken,
          refreshToken: data.refreshTokens.refreshToken,
          userId: data.refreshTokens.userId,
          sessionId: data.refreshTokens.sessionId,
        },
      });
    } else {
      logToFile(`Ошибка при обновлении токена: ${data.refreshTokens.errorType}`);
      if (data instanceof Error) {
        throw new Error(data.message);
      }
      throw new Error('Unknown error');
    }
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw new Error('Unknown error');
  }
}
