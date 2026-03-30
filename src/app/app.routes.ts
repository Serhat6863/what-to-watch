import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./modules/movies/movie-list/movie-list').then(m => m.MovieListComponent),
    title: 'What to Watch — Trending',
  },
  {
    path: 'movies/:id',
    loadComponent: () =>
      import('./modules/movies/movie-detail/movie-detail').then(m => m.MovieDetailComponent),
    title: 'Movie Details — What to Watch',
  },
  {
    path: 'watchlist',
    loadComponent: () =>
      import('./modules/watchlist/watchlist').then(m => m.WatchlistComponent),
    title: 'My Watchlist — What to Watch',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
