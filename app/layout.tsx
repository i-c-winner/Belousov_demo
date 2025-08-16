'use client';
import './globals.css';
import dynamic from 'next/dynamic';
import { Provider } from 'react-redux';
import { store } from '@/lib/store/strore';
import { ModalWrapper } from '@/lib/modal/modalWrapper';
import HomeIcon from '@mui/icons-material/Home';
import LogoutIcon from '@mui/icons-material/Logout';
import { ThemeProvider, Tooltip } from '@mui/material';
import { Box } from '@mui/system';
import { Header } from '@/components/header/header';
import { theme } from '@/theme/theme';
import { useRouter } from 'next/navigation';
import Button from '@mui/material/Button';

import { shemes } from '@/lib/graph/schems';
import { getBaseUrl } from '@/servicies/url/getUrl';

const Websocket = dynamic(() => {
  return import('@/servicies/websocket/websocketProvider');
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();

  function home() {
    router.push('/enterPage');
  }

  const baseUrl = getBaseUrl();
  const fullApiUrl = `${baseUrl}api/logout`;
  async function logOut() {
    try {
      const result = await fetch(fullApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: shemes.mutationSchemes.logoutUser,
          variables: {},
        }),
        cache: 'no-store',
      });
      const answer = await result.json();
      if (answer.error) {
        router.push('/');
      }
      throw new Error(answer.message);
    } catch (error: any) {
      console.error('logOut error');
      router.push('/');
    }
  }

  return (
    <html lang="en">
      <body>
        <Box className="body">
          <Provider store={store}>
            <ThemeProvider theme={theme}>
              <Header />
              {children}
              <ModalWrapper></ModalWrapper>
              {/*<Websocket />*/}
              <Box className={'footer'}>
                <Button onClick={home}>
                  <Tooltip title={'Домой'}>
                    <HomeIcon sx={{ fontSize: '60px' }} />
                  </Tooltip>
                </Button>

                <Tooltip title={'Выйти'}>
                  <Button onClick={logOut} variant="text">
                    <LogoutIcon sx={{ fontSize: '60px' }} />
                  </Button>
                </Tooltip>
              </Box>
            </ThemeProvider>
          </Provider>
        </Box>
      </body>
    </html>
  );
}
