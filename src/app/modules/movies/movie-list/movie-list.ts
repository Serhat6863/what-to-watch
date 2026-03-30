import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TmdbApiService } from '../../../core/services/tmdb-api';
import { Movie } from '../movie.model';
import { MovieCardComponent } from '../../../shared/components/movie-card/movie-card';
import { WatchlistService } from '../../watchlist/watchlist.service';
import { HeroBannerComponent } from '../hero-banner/hero-banner';

@Component({
  selector: 'app-movie-list',
  imports: [MovieCardComponent, HeroBannerComponent],
  templateUrl: './movie-list.html',
  styleUrl: './movie-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovieListComponent implements OnInit {
  private readonly tmdbApi = inject(TmdbApiService);
  private readonly destroyRef = inject(DestroyRef);
  readonly watchlistService = inject(WatchlistService);

  readonly movies = signal<Movie[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly skeletonItems = Array.from({ length: 10 }, (_, i) => i);

  ngOnInit(): void {
    this.fetchTrending();
  }

  reload(): void {
    if (this.loading()) return;
    this.error.set(null);
    this.loading.set(true);
    this.fetchTrending();
  }

  onAddToWatchlist(movie: Movie): void {
    this.watchlistService.toggle(movie);
  }

  private fetchTrending(): void {
    this.tmdbApi
      .getTrendingMovies()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.movies.set(response.results);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Failed to load movies. Please try again.');
          this.loading.set(false);
        },
      });
  }
}
