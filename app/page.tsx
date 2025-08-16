import { Form } from '@/components/form/form';
import { ApolloProviderWrapper } from '@/components/form/apolloProviderWrapper';
import { Typography } from '@mui/material';
import { getVersion } from '@/servicies/getVersion';

/**
 * Компонент авторизации
 *
 * @returns {Promise<JSX.Element>}
 */
export default async function Home() {
  return (
    <div className="global">
      <ApolloProviderWrapper>
        <Form />
      </ApolloProviderWrapper>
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
    </div>
  );
}
