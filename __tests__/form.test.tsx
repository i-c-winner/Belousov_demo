import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Form } from '../components/form/form';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { modalSlice } from '../lib/store/slicer/modalSlice';

// Моки
const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

const mockDispatch = jest.fn();
jest.mock('react-redux', () => ({
  ...jest.requireActual('react-redux'),
  useDispatch: () => mockDispatch,
}));

jest.mock('@/config/constants', () => ({
  CONSTANTS: {
    ERROR: {
      AUTH_FAILED: 'AUTH_FAILED',
      TOO_MANY_REQS: 'TOO_MANY_REQS',
      UNAVAIL_SVC: 'UNAVAIL_SVC',
    },
  },
}));

jest.mock('@/config/config.json', () => ({
  ATTEMPT_COUNT: 3,
}));

jest.mock('@/servicies/url/getUrl', () => ({
  getBaseUrl: () => 'http://localhost:3000/',
}));

jest.mock('@/lib/graph/schems', () => ({
  shemes: {
    querySchemes: {
      getUsers: 'query GetUsers { getUsers { userId userName } }',
    },
    mutationSchemes: {
      loginUser:
        'mutation LoginUser($userId: Int!, $password: String!) { loginUser(userId: $userId, password: $password) { userId sessionId } }',
    },
  },
}));

jest.mock('@/lib/error/myError', () => ({
  MyError: class MyError extends Error {
    constructor(message: string) {
      super(message);
      this.name = 'MyError';
    }
  },
}));

// Мок fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;

// Создаем тестовый store
const createTestStore = () => {
  return configureStore({
    reducer: {
      modal: modalSlice.reducer,
    },
  });
};

// Wrapper компонент для тестов
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const store = createTestStore();
  return <Provider store={store}>{children}</Provider>;
};

describe('Form Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Мок для fetchUsers
    mockFetch.mockImplementation((url) => {
      if (url.includes('/api/getUsers')) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              data: {
                getUsers: [
                  { userId: 1, userName: 'Test User 1' },
                  { userId: 2, userName: 'Test User 2' },
                ],
              },
            }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      });
    });
  });

  describe('Initial Render', () => {
    it('should render form elements', () => {
      render(
        <TestWrapper>
          <Form />
        </TestWrapper>
      );

      expect(screen.getByLabelText(/Имя/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Пароль/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Войти/i })).toBeInTheDocument();
    });

    it('should load users and enable form', async () => {
      render(
        <TestWrapper>
          <Form />
        </TestWrapper>
      );

      await waitFor(() => {
        const form = document.querySelector('form');
        expect(form).toHaveStyle({ opacity: '1' });
        expect(form).toHaveStyle({ pointerEvents: 'initial' });
      });
    });
  });

  describe('Password Toggle', () => {
    it('should toggle password visibility', async () => {
      render(
        <TestWrapper>
          <Form />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByLabelText(/Имя/i)).not.toHaveAttribute('aria-disabled', 'true');
      });

      const passwordInput = screen.getByLabelText(/Пароль/i);
      const checkbox = screen.getByRole('checkbox');

      // Изначально пароль скрыт
      expect(passwordInput).toHaveAttribute('type', 'password');

      // Кликаем на чекбокс
      fireEvent.click(checkbox);

      // Пароль должен стать видимым
      expect(passwordInput).toHaveAttribute('type', 'text');

      // Кликаем еще раз
      fireEvent.click(checkbox);

      // Пароль снова скрыт
      expect(passwordInput).toHaveAttribute('type', 'password');
    });
  });

  describe('Form Validation', () => {
    it('should show error when username and password are empty', async () => {
      render(
        <TestWrapper>
          <Form />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByLabelText(/Имя/i)).not.toHaveAttribute('aria-disabled', 'true');
      });

      const submitButton = screen.getByRole('button', { name: /Войти/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/Введите имя и пароль/i)).toBeInTheDocument();
      });
    });

    it('should show error when only username is provided', async () => {
      render(
        <TestWrapper>
          <Form />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByLabelText(/Имя/i)).not.toHaveAttribute('aria-disabled', 'true');
      });

      const usernameInput = screen.getByLabelText(/Имя/i);
      fireEvent.change(usernameInput, { target: { value: 'Test User 1' } });

      const submitButton = screen.getByRole('button', { name: /Войти/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/Введите имя и пароль/i)).toBeInTheDocument();
      });
    });

    it('should show error when only password is provided', async () => {
      render(
        <TestWrapper>
          <Form />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByLabelText(/Имя/i)).not.toHaveAttribute('aria-disabled', 'true');
      });

      const passwordInput = screen.getByLabelText(/Пароль/i);
      fireEvent.change(passwordInput, { target: { value: 'password123' } });

      const submitButton = screen.getByRole('button', { name: /Войти/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/Введите имя и пароль/i)).toBeInTheDocument();
      });
    });
  });

  describe('Login Success', () => {
    it('should successfully login and navigate to enterPage', async () => {
      render(
        <TestWrapper>
          <Form />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByLabelText(/Имя/i)).not.toHaveAttribute('aria-disabled', 'true');
      });

      // Выбираем пользователя
      const usernameInput = screen.getByLabelText(/Имя/i);
      fireEvent.change(usernameInput, { target: { value: 'Test User 1' } });

      await waitFor(() => {
        expect(screen.getByRole('option', { name: 'Test User 1' })).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole('option', { name: 'Test User 1' }));

      // Вводим пароль
      const passwordInput = screen.getByLabelText(/Пароль/i);
      fireEvent.change(passwordInput, { target: { value: 'password123' } });

      // Мокаем успешный ответ
      mockFetch.mockImplementationOnce((url) => {
        if (url.includes('/api/login')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ success: true }),
          });
        }
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      });

      const submitButton = screen.getByRole('button', { name: /Войти/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/enterPage');
      });
    });
  });

  describe('Form Interaction', () => {
    it('should clear error when form field changes', async () => {
      render(
        <TestWrapper>
          <Form />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByLabelText(/Имя/i)).not.toHaveAttribute('aria-disabled', 'true');
      });

      // Сначала вызываем ошибку
      const submitButton = screen.getByRole('button', { name: /Войти/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/Введите имя и пароль/i)).toBeInTheDocument();
      });

      // Изменяем поле формы
      const usernameInput = screen.getByLabelText(/Имя/i);
      fireEvent.change(usernameInput, { target: { value: 'Test User' } });

      // Ошибка должна исчезнуть
      await waitFor(() => {
        expect(screen.queryByText(/Введите имя и пароль/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Autocomplete Functionality', () => {
    it('should display user options in autocomplete', async () => {
      render(
        <TestWrapper>
          <Form />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByLabelText(/Имя/i)).not.toHaveAttribute('aria-disabled', 'true');
      });

      const usernameInput = screen.getByLabelText(/Имя/i);
      fireEvent.change(usernameInput, { target: { value: 'Test' } });

      await waitFor(() => {
        expect(screen.getByRole('option', { name: 'Test User 1' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'Test User 2' })).toBeInTheDocument();
      });
    });
  });

  describe('Component Structure', () => {
    it('should have proper accessibility attributes', () => {
      render(
        <TestWrapper>
          <Form />
        </TestWrapper>
      );

      const usernameInput = screen.getByLabelText(/Имя/i);
      const passwordInput = screen.getByLabelText(/Пароль/i);
      const submitButton = screen.getByRole('button', { name: /Войти/i });

      expect(usernameInput).toHaveAttribute('role', 'combobox');
      expect(passwordInput).toHaveAttribute('type', 'password');
      expect(submitButton).toHaveAttribute('type', 'button');
    });
  });
});
