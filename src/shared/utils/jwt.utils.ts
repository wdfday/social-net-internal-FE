/**
 * JWT Token utilities for client-side token validation and manipulation.
 * It provides methods to decode, validate, and extract information from JWT tokens
 * without requiring cryptographic verification on the client side.
 */

export interface JWTPayload {
  sub: string; // subject (usually user ID or email)
  exp: number; // expiration time
  iat: number; // issued at
  [key: string]: any; // additional claims
}

/**
 * Decode JWT token payload without cryptographic verification.
 * Extracts and parses the payload section of a JWT token for client-side use.
 * Note: This only decodes the payload and does not verify the token signature.
 */
export const decodeJWTPayload = (token: string): JWTPayload | null => {
  try {
    if (!token) {
      return null;
    }

    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    // Decode the payload (second part)
    const payload = parts[1];
    
    // Add padding if needed for base64 decoding
    const paddedPayload = payload.replace(/-/g, '+').replace(/_/g, '/');
    const decodedPayload = atob(paddedPayload);
    
    return JSON.parse(decodedPayload) as JWTPayload;
  } catch (error) {
    return null;
  }
};

/**
 * Check if JWT token has expired based on the expiration timestamp.
 * Compares the token's expiration time with the current system time.
 */
export const isJWTExpired = (token: string): boolean => {
  const payload = decodeJWTPayload(token);
  
  if (!payload || !payload.exp) {
    return true; // Consider invalid tokens as expired
  }

  const currentTime = Date.now() / 1000; // Convert to seconds
  return payload.exp < currentTime;
};

/**
 * Extract the expiration time from JWT token and return as Date object.
 * Converts the Unix timestamp from the token into a JavaScript Date instance.
 */
export const getJWTExpiration = (token: string): Date | null => {
  const payload = decodeJWTPayload(token);
  
  if (!payload || !payload.exp) {
    return null;
  }

  return new Date(payload.exp * 1000); // Convert from seconds to milliseconds
};

/**
 * Calculate the remaining time until token expiration in minutes.
 * Returns the time difference between current time and token expiration time.
 */
export const getTimeUntilExpiration = (token: string): number | null => {
  const expirationDate = getJWTExpiration(token);
  
  if (!expirationDate) {
    return null;
  }

  const now = new Date();
  const timeDiff = expirationDate.getTime() - now.getTime();
  
  return Math.floor(timeDiff / (1000 * 60)); // Convert to minutes
};

/**
 * Extract the subject (user identifier) from JWT token payload.
 * Returns the 'sub' claim which typically contains user ID or email address.
 */
export const getJWTSubject = (token: string): string | null => {
  const payload = decodeJWTPayload(token);
  return payload?.sub || null;
};

/**
 * Validate JWT token format structure without cryptographic verification.
 * Checks if the token has the correct three-part structure and valid base64 encoding.
 */
export const isValidJWTFormat = (token: string): boolean => {
  if (!token) {
    return false;
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return false;
  }

  // Try to decode each part
  try {
    for (const part of parts) {
      if (!part) return false;
      
      // Check if it's valid base64
      const paddedPart = part.replace(/-/g, '+').replace(/_/g, '/');
      atob(paddedPart);
    }
    
    return true;
  } catch (error) {
    return false;
  }
}; 