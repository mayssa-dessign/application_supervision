/*كي  يعمل  user login ،token : بطاقة تعريف رقمية
، السيرفر يعطيه JWT token، والـ frontend يستعمله باش يعرف المستخدم مسجّل دخول وما يضطرش يعمل login كل مرة.
 */

/**
 * JWT Token Management Utilities
 */

export const tokenUtils = {
  setToken: (token) => {
    if (!token) return;
    localStorage.setItem('telecom_token', token);
  },

  getToken: () => {
    return localStorage.getItem('telecom_token');
  },

  removeToken: () => {
    localStorage.removeItem('telecom_token');
  },

  hasToken: () => {
    return !!localStorage.getItem('telecom_token');
  },

  decodeToken: (token) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  },

  isTokenExpired: (token) => {
    try {
      const decoded = tokenUtils.decodeToken(token);
      if (!decoded || !decoded.exp) return true;
      const expirationTime = decoded.exp * 1000;
      return Date.now() >= expirationTime;
    } catch (error) {
      return true;
    }
  }
};

export const { setToken, getToken, removeToken, hasToken, decodeToken, isTokenExpired } = tokenUtils;