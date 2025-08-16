import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ApolloClient, gql, HttpLink, InMemoryCache } from '@apollo/client';
import { getBaseUrl } from '@/servicies/url/getUrl';
import { logToFile } from '@/lib/logger';

const GRAPHQL_ENDPOINT = getBaseUrl();
/**
 * Обработчик POST запросов для проксирования GraphQL-запросов с добавлением токена доступа.
 *
 * Этот маршрут принимает GraphQL-запрос (query или mutation) в теле POST-запроса,
 * добавляет токен доступа из кукисов в заголовок авторизации и перенаправляет запрос
 * на основной GraphQL-сервер.
 * @param request Объект запроса, содержащий GraphQL-запрос в JSON-теле.
 * @returns JSON ответ от GraphQL-сервера или сообщение об ошибке.
 */
export async function POST(request: Request) {
  const cookiesStore = await cookies();
  const accessTokenValue = cookiesStore.get('accessToken');
  const accessToken = accessTokenValue ? accessTokenValue.value : null;

  const httpLink = new HttpLink({
    uri: GRAPHQL_ENDPOINT,
  });

  const client = new ApolloClient({
    link: httpLink,
    cache: new InMemoryCache(),
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken && { authorization: `Bearer ${accessToken}` }),
    },
  });
  const currentUser = gql(`
    query getCurrentUser {
      getCurrentUser {
        __typename
        ...on GetCurrentUserSuccess {
          sessionId
          userId
          userName          
        }
        ...on GetCurrentUserError {
          error
          errorType          
        }
      }
    }
  `);
  try {
    const { data } = await client.mutate({
      mutation: currentUser,
      fetchPolicy: 'no-cache',
    });

    if (data.getCurrentUser.__typename === 'GetCurrentUserSuccess') {
      logToFile('Запрос currentUser выполнен успешно');
      return NextResponse.json({
        message: 'Запрос GraphQL успешно выполнен',
        data: data.getCurrentUser, // Отправляем обратно полную часть data из ответа Apollo.
        error: false,
      });
    } else {
      logToFile('Ошибка при получении currentUser');
      throw new Error(data.getCurrentUser.errorType || 'Неизвестная ошибка GraphQL-операции.');
    }
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Произошла неизвестная ошибка.';
    return NextResponse.json(
      {
        message: `Ошибка при выполнении GraphQL-запроса: ${errorMessage}`,
        error: true,
      },
      { status: 500 }
    );
  }
}
