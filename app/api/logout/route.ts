import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ApolloClient, gql, HttpLink, InMemoryCache } from '@apollo/client';
import { getBDUrl } from '@/servicies/url/getUrl'; // Предполагается, что getBaseUrl возвращает URL вашего GraphQL-сервера

const GRAPHQL_ENDPOINT = getBDUrl();

const LOGOUT_MUTATION = gql`
  mutation logoutUser {
    __typename
    logoutUser {
      ... on LogoutUserError {
        error
        errorType
      }
      ... on LogoutUserSuccess {
        sessionId
        userId
      }
    }
  }
`;

/**
 * Обработчик POST запросов для выхода из системы (logout).
 * @param request Объект запроса.
 * @returns JSON ответ.
 */
export async function POST(request: Request) {
  const cookieStore = await cookies();
  const accessTokenValue = cookieStore.get('accessToken');
  const accessToken = accessTokenValue ? accessTokenValue.value : null;

  // Создаем HttpLink, указывающий на ваш GraphQL-сервер
  const httpLink = new HttpLink({
    uri: GRAPHQL_ENDPOINT,
  });

  const client = new ApolloClient({
    link: httpLink,
    cache: new InMemoryCache(), // Используем InMemoryCache, которая будет очищаться для каждого запроса
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken && { authorization: `Bearer ${accessToken}` }),
    },
  });

  try {
    const { data, errors } = await client.mutate({
      mutation: LOGOUT_MUTATION,
    });
    if (errors && errors.length > 0) {
      const errorMessage = errors.map((err) => err.message).join(', ');
      throw new Error(`GraphQL Errors: ${errorMessage}`);
    }

    // Предполагается, что мутация 'logout' возвращает объект с полем 'success'
    const logoutResult = data?.logout;

    if (data.logoutUser.__typename === 'LogoutUserSuccess') {
      cookieStore.delete('accessToken');
      cookieStore.delete('refreshToken');
      return NextResponse.json({
        message: logoutResult.message || 'logout success',
        error: false,
      });
    } else {
      throw new Error(
        logoutResult?.message || 'logout not successful according to server response'
      );
    }
  } catch (error: any) {
    cookieStore.delete('accessToken');
    cookieStore.delete('refreshToken');
    return NextResponse.json({
      error: true,
      message: error.message || 'An unknown error occurred during logout.',
    });
  }
}
