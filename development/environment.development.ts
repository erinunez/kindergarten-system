const currentOrigin = window.location.origin;

// Default API endpoint (fallback)
let apiEndPoint = 'http://localhost:80';
let api = '/api';
let production = false;
let baseHref = '/uc/';
let route = ''; // /
let urlStaging = '';

// Points/last-value API. '' on `ng serve` (proxy.conf.json forwards /points);
// deployed builds have no proxy, so they call the API host directly.
let pointsApi = '';

// Check the current origin and set apiEndPoint accordingly
if (currentOrigin.startsWith('http://localhost:4200')) {
  apiEndPoint = '';
  baseHref = '';
  pointsApi = '';
} else if (currentOrigin.startsWith(`${urlStaging}`)) {
  // Running on production host
  apiEndPoint = `${urlStaging}`;
  baseHref = '/uc/';
}

export const environment = {
  production: production,
  apiEndPoint: apiEndPoint,
  pointsApi: pointsApi,
  route: route,
  api_base: api,
  baseHref: baseHref,
};
