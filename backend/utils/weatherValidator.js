/**
 * Validates a city name string.
 * @param {string} city - The name of the city to validate.
 * @returns {boolean} - True if valid, false otherwise.
 */
export const validateCity = (city) => {
  if (!city || typeof city !== 'string') {
    return false;
  }

  const trimmed = city.trim();
  
  // Ensure the query is not empty after trimming
  if (trimmed.length === 0) {
    return false;
  }

  // Ensure length is reasonable (e.g., between 1 and 100 characters)
  if (trimmed.length > 100) {
    return false;
  }

  // Allow letters (including unicode/accented letters), numbers, spaces, hyphens, and commas
  const cityRegex = /^[\p{L}\p{N}\s,\-]+$/u;
  
  return cityRegex.test(trimmed);
};

/**
 * Sanitizes a city name string by trimming whitespace.
 * @param {string} city - The name of the city.
 * @returns {string} - Sanitized city name.
 */
export const sanitizeCity = (city) => {
  return city ? city.trim() : '';
};
