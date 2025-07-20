export function isUnauthorizedError(error: Error | any): boolean {
  if (!error) return false;
  
  // Check if error message contains unauthorized indicators
  const message = error.message || '';
  return /^401/.test(message) || 
         /unauthorized/i.test(message) || 
         /authentication required/i.test(message);
}

export function handleUnauthorizedError() {
  // Clear any local storage
  localStorage.clear();
  sessionStorage.clear();
  
  // Redirect to login
  window.location.href = "/login";
}

export function isAuthenticationError(error: any): boolean {
  return isUnauthorizedError(error) || 
         (error?.status === 401) || 
         (error?.response?.status === 401);
}