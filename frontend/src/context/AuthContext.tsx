import React, { createContext, useContext, useEffect, useReducer, ReactNode } from 'react';
import { User, AuthState } from '../types';
import { authApi } from '../api/auth';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role?: string) => Promise<void>;
  logout: () => void;
}

type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_AUTH'; payload: { user: User; token: string } }
  | { type: 'LOGOUT' };

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('gigflow_token'),
  isAuthenticated: false,
  isLoading: true,
};

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_AUTH':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
      };
    case 'LOGOUT':
      return { 
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false 
      };
    default:
      return state;
  }
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const logout = () => {
    localStorage.removeItem('gigflow_token');
    localStorage.removeItem('gigflow_user');
    dispatch({ type: 'LOGOUT' });
  };

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('gigflow_token');
      if (!token) {
        dispatch({ type: 'SET_LOADING', payload: false });
        return;
      }
      try {
        const res = await authApi.getMe();
        if (res && res.success && res.data?.user) {
          dispatch({ type: 'SET_AUTH', payload: { user: res.data.user, token } });
        } else {
          logout();
        }
      } catch (error) {
        console.error("Auth initialization failed:", error);
        logout();
      }
    };
    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await authApi.login({ email, password });
      if (res && res.success && res.data) {
        localStorage.setItem('gigflow_token', res.data.token);
        dispatch({ type: 'SET_AUTH', payload: res.data });
      }
    } catch (err) {
      throw err;
    }
  };

  const register = async (name: string, email: string, password: string, role?: string) => {
    try {
      const res = await authApi.register({ name, email, password, role });
      if (res && res.success && res.data) {
        localStorage.setItem('gigflow_token', res.data.token);
        dispatch({ type: 'SET_AUTH', payload: res.data });
      }
    } catch (err) {
      throw err;
    }
  };

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};