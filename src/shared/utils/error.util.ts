/**
 * Utility for extracting error messages from API responses
 */

interface ApiErrorResponse {
  response?: {
    data?: {
      message?: string;
      error?: string;
    };
    status?: number;
  };
  message?: string;
}

/**
 * Extract error message from API error response
 * @param error - Error object from API call
 * @param fallbackMessage - Default message if no specific error found
 * @returns User-friendly error message
 */
export const getErrorMessage = (error: unknown, fallbackMessage = 'An error occurred'): string => {
  if (!error) return fallbackMessage;

  const apiError = error as ApiErrorResponse;

  // Try to get message from response.data.message
  if (apiError.response?.data?.message) {
    return apiError.response.data.message;
  }

  // Try to get error from response.data.error
  if (apiError.response?.data?.error) {
    return apiError.response.data.error;
  }

  // Try to get message from error.message
  if (apiError.message) {
    return apiError.message;
  }

  // Return fallback
  return fallbackMessage;
};

/**
 * Check if error is a network error
 */
export const isNetworkError = (error: unknown): boolean => {
  const apiError = error as ApiErrorResponse;
  return !apiError.response && !!apiError.message;
};

/**
 * Check if error is a specific HTTP status
 */
export const isHttpStatus = (error: unknown, status: number): boolean => {
  const apiError = error as ApiErrorResponse;
  return apiError.response?.status === status;
};
