import { NextResponse } from 'next/server';
import { getBDUrl } from '@/servicies/url/getUrl';
import { cookies } from 'next/headers';
import { ApolloClient, gql, HttpLink, InMemoryCache } from '@apollo/client';

const GRAPHQL_ENDPOINT = getBDUrl();
const fetch = require('node-fetch');

/**
 * Обработчик POST запросов.
 * @param request Объект запроса.
 * @returns JSON ответ.
 */
export async function POST(answer: Request) {
  const cookieStore = await cookies();
  const body = await answer.json();
  try {
    const client = new ApolloClient({
      link: new HttpLink({
        uri: GRAPHQL_ENDPOINT,
        headers: {
          contentType: 'application/json',
        },
      }),
      cache: new InMemoryCache(),
    });

    const loginUser = gql`
      mutation loginUser($userId: Int!, $password: String!) {
        loginUser(userId: $userId, password: $password) {
          __typename
          ... on LoginUserSuccess {
            userId
            sessionId
            accessToken
            refreshToken
          }
          ... on LoginUserError {
            userId
            errorType
            error
          }
        }
      }
    `;

    const { data } = await client.mutate({
      mutation: loginUser,
      variables: body.variables,
      fetchPolicy: 'network-only',
    });
    if (data.loginUser.__typename === 'LoginUserSuccess') {
      cookieStore.set('accessToken', data.loginUser.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        sameSite: 'lax',
      });
      cookieStore.set('refreshToken', data.loginUser.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        sameSite: 'lax',
      });
      return NextResponse.json({
        message: 'Hello from the API POST route!',
        responce: data.loginUser,
        error: false,
      });
    } else {
      throw new Error(data.loginUser.errorType);
    }
  } catch (error: any) {
    return NextResponse.json({
      message: (error as Error).message,
      error: true,
      data: error,
    });
  }
}
