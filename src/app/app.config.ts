import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { IMAGE_LOADER, ImageLoaderConfig } from '@angular/common';

import { routes } from './app.routes';

const TMDB_IMAGE_SIZES = [92, 154, 185, 342, 500, 780, 1280] as const;

function tmdbImageLoader(config: ImageLoaderConfig): string {
  const width = config.width ?? 500;
  const size = TMDB_IMAGE_SIZES.reduce((prev, curr) =>
    Math.abs(curr - width) < Math.abs(prev - width) ? curr : prev
  );
  return `https://image.tmdb.org/t/p/w${size}${config.src}`;
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    { provide: IMAGE_LOADER, useValue: tmdbImageLoader },
  ],
};

