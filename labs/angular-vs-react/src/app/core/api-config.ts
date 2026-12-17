import { InjectionToken } from '@angular/core';

/**
 * Base URL of the API. Empty means "same origin": during `npm start` the dev server proxy
 * (proxy.conf.json) forwards /api to the backend, so no address is hardcoded in the source.
 */
export const API_URL = new InjectionToken<string>('API_URL', {
  providedIn: 'root',
  factory: () => ''
});
