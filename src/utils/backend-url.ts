const BACKEND_URL_KEY = 'backend-url';
const SHOW_BACKEND_URL_KEY = 'show-backend-url';

export const getBackendUrl = (): string =>
  localStorage.getItem(BACKEND_URL_KEY) || import.meta.env.VITE_API_URL || '';

export const setBackendUrl = (url: string): void => {
  localStorage.setItem(BACKEND_URL_KEY, url);
  window.location.reload();
};

export const shouldShowBackendUrl = (): boolean => {
  if (!localStorage.getItem(SHOW_BACKEND_URL_KEY)) {
    localStorage.setItem(SHOW_BACKEND_URL_KEY, 'false');
  }
  return localStorage.getItem(SHOW_BACKEND_URL_KEY) === 'true';
};
