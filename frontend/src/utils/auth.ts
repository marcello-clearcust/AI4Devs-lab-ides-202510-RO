const TOKEN_KEY = 'auth_token';

export interface LoginResponse {
  message: string;
  data: {
    token: string;
    user: {
      id: string;
      email: string;
      name: string;
      surname: string;
      role: string;
    };
  };
}

export interface User {
  id: string;
  email: string;
  name: string;
  surname: string;
  role: string;
}

/**
 * Stores the authentication token in localStorage
 */
export const setToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

/**
 * Retrieves the authentication token from localStorage
 */
export const getToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

/**
 * Removes the authentication token from localStorage
 */
export const removeToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
};

/**
 * Checks if user is authenticated (has a valid token)
 */
export const isAuthenticated = (): boolean => {
  return !!getToken();
};

/**
 * Logs in a user and stores the token
 */
export const login = async (
  email: string,
  password: string
): Promise<User> => {
  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3010';
  
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({
      message: 'Error del servidor',
      errors: {},
    }));

    throw {
      message: errorData.message || 'Error al iniciar sesión',
      status: response.status,
      errors: errorData.errors,
    };
  }

  const data: LoginResponse = await response.json();
  setToken(data.data.token);
  
  return data.data.user;
};

/**
 * Logs out the current user
 */
export const logout = (): void => {
  removeToken();
};

/**
 * Gets the current user from token (if needed)
 * Note: In a real app, you might want to decode the JWT token
 * or fetch user data from an endpoint
 */
export const getCurrentUser = (): User | null => {
  // For now, we'll need to fetch from an endpoint or decode JWT
  // This is a placeholder - implement based on your needs
  return null;
};

