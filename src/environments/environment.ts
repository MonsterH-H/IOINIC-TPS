// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  weather: {
    baseUrl: 'https://api.open-meteo.com/v1/forecast',
    archiveUrl: 'https://archive-api.open-meteo.com/v1/archive',
    geocodingUrl: 'https://geocoding-api.open-meteo.com/v1/search',
    city: 'Casablanca',
    latitude: 33.5731,
    longitude: -7.5898,
    timezone: 'Africa/Casablanca',
  },
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
