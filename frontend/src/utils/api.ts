import { getToken, removeToken } from './auth';
import { DegreeOption, PositionOption } from '../types/candidate';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3010';

export interface ApiError {
  message: string;
  status?: number;
  errors?: Record<string, string>;
}

// Simple cache for options to prevent duplicate requests
const optionsCache: {
  degrees: { data: DegreeOption[]; timestamp: number } | null;
  positions: { data: PositionOption[]; timestamp: number } | null;
} = {
  degrees: null,
  positions: null,
};

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

const convertErrorToUserMessage = (error: ApiError): string => {
  if (error.errors) {
    const errorMessages = Object.values(error.errors);
    if (errorMessages.length > 0) {
      return errorMessages[0];
    }
  }
  return error.message || 'Ocurrió un error. Por favor, intenta nuevamente.';
};

/**
 * Makes an authenticated API request with the JWT token
 */
const authenticatedFetch = async (
  url: string,
  options: RequestInit = {}
): Promise<Response> => {
  const token = getToken();
  
  const headers = {
    ...options.headers,
    'Content-Type': 'application/json',
  };

  if (token) {
    (headers as any)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // Handle 401 Unauthorized - token expired or invalid
  if (response.status === 401) {
    removeToken();
    // Redirect to login page
    window.location.href = '/login';
    throw {
      message: 'Sesión expirada. Por favor, inicia sesión nuevamente.',
      status: 401,
    } as ApiError;
  }

  return response;
};

export const submitCandidateForm = async (formData: FormData): Promise<void> => {
  try {
    const token = getToken();
    
    const response = await fetch(`${API_BASE_URL}/api/candidates`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        // Don't set Content-Type for FormData - browser will set it with boundary
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        message: 'Error del servidor',
        errors: {},
      }));

      const apiError: ApiError = {
        message: errorData.message || `Error ${response.status}: ${response.statusText}`,
        status: response.status,
        errors: errorData.errors,
      };

      throw apiError;
    }
  } catch (error) {
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw {
        message: 'Error de conexión. Por favor, verifica tu conexión a internet.',
        status: 0,
      } as ApiError;
    }

    if (error && typeof error === 'object' && 'message' in error) {
      throw {
        ...error as ApiError,
        message: convertErrorToUserMessage(error as ApiError),
      };
    }

    throw error;
  }
};

export const fetchDegreeOptions = async (): Promise<DegreeOption[]> => {
  // Check cache first
  const now = Date.now();
  if (optionsCache.degrees && (now - optionsCache.degrees.timestamp) < CACHE_DURATION) {
    return optionsCache.degrees.data;
  }

  try {
    const response = await authenticatedFetch(`${API_BASE_URL}/api/degrees`);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        message: 'Error al obtener opciones de grado',
        errors: {},
      }));

      throw {
        message: errorData.message || 'Error al obtener opciones de grado',
        status: response.status,
        errors: errorData.errors,
      } as ApiError;
    }

    const data = await response.json();
    const degrees = data.data || [];
    
    // Update cache
    optionsCache.degrees = {
      data: degrees,
      timestamp: now,
    };
    
    return degrees;
  } catch (error) {
    // If we have cached data and request failed, return cached data
    if (optionsCache.degrees) {
      return optionsCache.degrees.data;
    }
    
    if (error && typeof error === 'object' && 'message' in error) {
      throw {
        ...error as ApiError,
        message: convertErrorToUserMessage(error as ApiError),
      };
    }
    throw error;
  }
};

export const fetchPositionOptions = async (): Promise<PositionOption[]> => {
  // Check cache first
  const now = Date.now();
  if (optionsCache.positions && (now - optionsCache.positions.timestamp) < CACHE_DURATION) {
    return optionsCache.positions.data;
  }

  try {
    const response = await authenticatedFetch(`${API_BASE_URL}/api/positions`);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        message: 'Error al obtener opciones de posición',
        errors: {},
      }));

      throw {
        message: errorData.message || 'Error al obtener opciones de posición',
        status: response.status,
        errors: errorData.errors,
      } as ApiError;
    }

    const data = await response.json();
    const positions = data.data || [];
    
    // Update cache
    optionsCache.positions = {
      data: positions,
      timestamp: now,
    };
    
    return positions;
  } catch (error) {
    // If we have cached data and request failed, return cached data
    if (optionsCache.positions) {
      return optionsCache.positions.data;
    }
    
    if (error && typeof error === 'object' && 'message' in error) {
      throw {
        ...error as ApiError,
        message: convertErrorToUserMessage(error as ApiError),
      };
    }
    throw error;
  }
};

