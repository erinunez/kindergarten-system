// Used by `ng serve`: the app runs at http://localhost:4200 and the Laravel
// backend at http://localhost:80.
const baseUrl = 'http://localhost:80';

export const environment = {
  production: false,
  baseUrl,
  apiUrl: `${baseUrl}/api`,
};
