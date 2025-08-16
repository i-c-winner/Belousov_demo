import { ApolloClient, InMemoryCache } from '@apollo/client';

const client = new ApolloClient({
  uri: 'https://dev.gpr.technocs.ru:4000/graphiql',
  cache: new InMemoryCache(),
});

export { client };
