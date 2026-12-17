export const saveToken = (token) => {
  localStorage.setItem('authToken', token.access);
  localStorage.setItem('refreshToken', token.refresh);
};

export const clearToken = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('refreshToken');
};

export const getToken = () => {
    return localStorage.getItem('authToken');
};

export const authFetch = (url, options = {}) => {
    const token = getToken();
    const headers = options.headers ? {...options.headers} : {};
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
        headers['Content-Type'] = 'application/json';
        return fetch(url, {...options, headers});
    }
};