/**
 * Utility functions for safe array operations
 */

/**
 * Safely filter an array, returning empty array if input is not an array
 */
export const safeFilter = <T>(
  array: T[] | undefined | null,
  predicate: (item: T, index: number) => boolean
): T[] => {
  if (!Array.isArray(array)) {
    return [];
  }
  return array.filter(predicate);
};

/**
 * Safely map an array, returning empty array if input is not an array
 */
export const safeMap = <T, U>(
  array: T[] | undefined | null,
  mapper: (item: T, index: number) => U
): U[] => {
  if (!Array.isArray(array)) {
    return [];
  }
  return array.map(mapper);
};

/**
 * Safely slice an array, returning empty array if input is not an array
 */
export const safeSlice = <T>(
  array: T[] | undefined | null,
  start?: number,
  end?: number
): T[] => {
  if (!Array.isArray(array)) {
    return [];
  }
  return array.slice(start, end);
};

/**
 * Safely find an item in an array, returning undefined if input is not an array
 */
export const safeFind = <T>(
  array: T[] | undefined | null,
  predicate: (item: T, index: number) => boolean
): T | undefined => {
  if (!Array.isArray(array)) {
    return undefined;
  }
  return array.find(predicate);
};

/**
 * Safely get array length, returning 0 if input is not an array
 */
export const safeLength = <T>(array: T[] | undefined | null): number => {
  if (!Array.isArray(array)) {
    return 0;
  }
  return array.length;
};

/**
 * Safely check if array is empty, returning true if input is not an array
 */
export const safeIsEmpty = <T>(array: T[] | undefined | null): boolean => {
  if (!Array.isArray(array)) {
    return true;
  }
  return array.length === 0;
};

/**
 * Safely check if array has items, returning false if input is not an array
 */
export const safeHasItems = <T>(array: T[] | undefined | null): boolean => {
  if (!Array.isArray(array)) {
    return false;
  }
  return array.length > 0;
};

/**
 * Ensure value is an array, returning empty array if not
 */
export const ensureArray = <T>(value: T[] | undefined | null): T[] => {
  if (!Array.isArray(value)) {
    return [];
  }
  return value;
};

/**
 * Safely concatenate arrays, returning empty array if inputs are not arrays
 */
export const safeConcat = <T>(
  ...arrays: (T[] | undefined | null)[]
): T[] => {
  const validArrays = arrays.filter(Array.isArray) as T[][];
  return validArrays.reduce((acc, curr) => acc.concat(curr), []);
};

