import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LoginPage from '../LoginPage';
import apiClient from '../../../api/apiClient';

// 1️⃣ Mock react-router-dom
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  BrowserRouter: ({ children }) => <div>{children}</div>,
  Router: ({ children }) => <div>{children}</div>,   // 👈 FIX
  Link: ({ children, to }) => <a href={to}>{children}</a>,
}));

// 2️⃣ Mock API client
jest.mock('../../../api/apiClient');

// 3️⃣ Mock AuthContext
const mockLogin = jest.fn();
jest.mock('../../../contexts/AuthContext', () => ({
  useAuth: () => ({
    login: mockLogin,
    isAuthenticated: false,
  }),
}));

describe('LoginPage Unit Test', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should render login form', () => {
    render(
      <div>
        <LoginPage />
      </div>
    );

    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Mot de passe/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Se connecter/i })).toBeInTheDocument();
  });

  test('should call login on successful submission and navigate', async () => {
    apiClient.post.mockResolvedValue({
      data: { accessToken: 'mock_token', refreshToken: 'mock_refresh' },
    });

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText(/Mot de passe/i), { target: { value: 'password123' } });

    fireEvent.click(screen.getByRole('button', { name: /Se connecter/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'password123');
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });
});
