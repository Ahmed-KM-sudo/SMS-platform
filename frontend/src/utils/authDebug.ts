/**
 * Authentication debugging utilities
 */

export const checkAuthStatus = () => {
  const token = localStorage.getItem('authToken');
  const hasToken = !!token;
  
  const info = {
    hasToken,
    tokenLength: token?.length || 0,
    tokenPreview: token ? `${token.substring(0, 20)}...` : 'No token',
    timestamp: new Date().toISOString()
  };
  
  console.log('🔐 Auth Status Check:', info);
  return info;
};

export const logAuthHeaders = () => {
  const token = localStorage.getItem('authToken');
  if (token) {
    console.log('✅ Authorization header will be:', `Bearer ${token.substring(0, 20)}...`);
  } else {
    console.warn('⚠️ No authorization token available!');
  }
};

export const clearAuthAndReload = () => {
  console.log('🔄 Clearing auth and reloading...');
  localStorage.removeItem('authToken');
  window.location.href = '/login';
};
