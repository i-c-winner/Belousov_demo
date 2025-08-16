'use client';
import { Autocomplete, Button, Checkbox, TextField, Typography } from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import './index.scss';
import { CONSTANTS } from '@/config/constants';
import { MyError } from '@/lib/error/myError';
import { shemes } from '@/lib/graph/schems';
import { getBaseUrl } from '@/servicies/url/getUrl';
import config from '@/config/config.json';
import { useDispatch } from 'react-redux';
import { modalVisionChange } from '@/lib/store/slicer/modalSlice';

const { ATTEMPT_COUNT } = config;
const { ERROR } = CONSTANTS;
const baseUrl = getBaseUrl();
const fullApiUrl = `${baseUrl}api/getUsers`;
async function fetchUsers() {
  try {
    const resultat = await fetch(fullApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: shemes.querySchemes.getUsers,
        variables: {},
      }),
      cache: 'no-cache',
    });
    return await resultat.json();
  } catch (error) {
    console.error(error, 'ошибка в момент запроса к getUsers');
    throw error;
  }
}

function Form() {
  type TUsersList = {
    userId?: number;
    userLoginApi?: string;
    userLoginHidden?: string;
    userLoginHideweb?: string;
    userLoginWeb?: string;
    userName: string;
  }[];
  const dispatch = useDispatch();
  const [usersList, setUsersList] = useState<TUsersList>([]);
  const [typeInput, setTypeInput] = useState<'password' | 'text'>('password');
  const [loaded, setLoaded] = useState<boolean>(false);
  const [hasError, setHasError] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const refUser = useRef<HTMLInputElement>(null);
  const refPassword = useRef<HTMLInputElement>(null);
  const router = useRouter();

  function toggleTypeInput() {
    if (typeInput === 'password') {
      setTypeInput('text');
    } else {
      setTypeInput('password');
    }
  }
  async function loginWithRetry(url: string, body: any) {
    let loginIsSuccess = false;
    let attempt = 0;
    while (!loginIsSuccess && attempt < ATTEMPT_COUNT) {
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
          cache: 'no-store',
        });
        const data = await response.json();
        if (data.error) {
          throw new Error(data.message);
        }
        loginIsSuccess = true;
        dispatch(modalVisionChange({ modalIsOpen: false, children: 'default' }));
        return data;
      } catch (error: any) {
        if (error.hasOwnProperty('error')) {
          if (error.error === ERROR.TOO_MANY_REQS) {
            attempt++;
          } else {
            attempt++;
            throw error;
          }
        }
        attempt++;
        await new Promise((resolve) => setTimeout(resolve, 200 * attempt));
        if (attempt >= ATTEMPT_COUNT) {
          throw new Error(error.message);
        }
      }
    }
  }

  async function submit() {
    if (refUser.current && refPassword.current) {
      dispatch(modalVisionChange({ modalIsOpen: true, children: 'loader' }));
      const user = usersList.find((user) => {
        return user.userName === refUser.current?.value;
      });
      const idUser = user?.userId || undefined;
      const params = {
        userId: Number(idUser),
        password: refPassword.current?.value,
      };
      if (idUser && refPassword.current?.value) {
        const fullApiUrl = `${baseUrl}api/login`;
        try {
          const data = await loginWithRetry(fullApiUrl, {
            query: shemes.mutationSchemes.loginUser,
            variables: params,
          });
          router.push('/enterPage');
        } catch (error: any) {
          dispatch(modalVisionChange({ modalIsOpen: false, children: 'default' }));
          console.error(error, error.message, 'loginIn error');
          if (error.message === ERROR.AUTH_FAILED) {
            setError('Проверьте имя / пароль');
          } else if (error.message === ERROR.TOO_MANY_REQS) {
            setError('Превышено число подключений. Попробуйте позднее');
          } else if (error.message === ERROR.UNAVAIL_SVC) {
            setError('Сервер недоступен. Попробуйте позднее');
          } else {
            setError('Ошибка сервера');
          }
          setHasError(true);
        }
      } else {
        dispatch(modalVisionChange({ modalIsOpen: false, children: 'default' }));
        setError('Введите имя и пароль');
        setHasError(true);
      }
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLFormElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      submit();
    }
  };

  function changeField() {
    if (hasError) setHasError(false);
  }

  function getUsers() {}

  useEffect(() => {
    async function loadUsers() {
      try {
        const result = await fetchUsers();
        if (result.hasOwnProperty('message')) {
        }
        if (result?.hasOwnProperty('data')) {
          const resultat = result.data as {
            getUsers: TUsersList;
          };
          setUsersList(resultat.getUsers);
          setLoaded(true);
        } else {
          if (result?.hasOwnProperty('serverHasAnswer')) {
            const newError = result as unknown as {
              message: string;
              serverHasAnswer: boolean;
            };
            throw new MyError(newError.message);
          }
        }
      } catch (error) {
        console.error(error, 'getUsers error');
      }
    }

    loadUsers();
  }, []);

  return (
    <form
      style={{ opacity: loaded ? 1 : 0.5, pointerEvents: loaded ? 'initial' : 'none' }}
      className="form"
      onKeyDown={handleKeyDown}
      onChange={changeField}
    >
      <div className="input-container">
        <Autocomplete
          getOptionKey={() => Math.floor(Math.random() * 100000)}
          getOptionLabel={(option) => {
            function cutText(text: string) {
              if (text.length < 35) {
                return text;
              }
              return text.slice(0, 35) + '...';
            }

            if (typeof option === 'string') {
              return cutText(option);
            }
            return cutText(option.userName);
          }}
          disablePortal
          sx={{
            outline: 'none',
          }}
          freeSolo
          options={usersList}
          renderInput={(params) => <TextField inputRef={refUser} {...params} label={'Имя'} />}
        ></Autocomplete>
        <span></span>
      </div>
      <div className="input-container">
        <TextField
          type={typeInput}
          inputRef={refPassword}
          sx={{
            backgroundColor: '#fff',
            fontSize: '0.875rem',
            lineHeight: '1.25rem',
            borderRadius: '0.5rem',
            /*box-shadow: 0 0 0 0 rgba(0, 0, 0, 0.05);*/
            boxShadow: 'initial',
            marginTop: '10px',
            width: '100%',
            boxSizing: 'border-box',
          }}
          label="Пароль"
          variant="outlined"
        ></TextField>
        <Checkbox
          classes={{
            root: 'checkbox',
          }}
          onChange={toggleTypeInput}
        ></Checkbox>
        {/*<input ref={refPassword} name="password" type="password" placeholder="Enter password" />*/}
      </div>
      <Button variant="contained" onClick={submit}>
        Войти
      </Button>
      {hasError && <Typography color="error">{error}</Typography>}
    </form>
  );
}

export { Form };
