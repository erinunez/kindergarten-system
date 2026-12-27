// Production settings. `ng serve` and development builds swap this file for
// environment.development.ts (see fileReplacements in angular.json).

// Empty means the backend is on the same host as the app. Set the backend's
// address here if it is on another host.
const baseUrl = '';

export const environment = {
  production: true,
  baseUrl,
  apiUrl: `${baseUrl}/api`,
};
