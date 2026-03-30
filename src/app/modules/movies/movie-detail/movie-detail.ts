import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DecimalPipe, Location, NgOptimizedImage } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TmdbApiService } from '../../../core/services/tmdb-api';
import { MovieDetail } from '../movie.model';
import { WatchlistService } from '../../watchlist/watchlist.service';

@Component({
  selector: 'app-movie-detail',
  imports: [NgOptimizedImage, DecimalPipe, RouterLink],
  templateUrl: './movie-detail.html',
  styleUrl: './movie-detail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovieDetailComponent implements OnInit {
  private readonly tmdbApi = inject(TmdbApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);
  private readonly destroyRef = inject(DestroyRef);
  private readonly watchlistService = inject(WatchlistService);

  readonly movie = signal<MovieDetail | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly inWatchlist = computed(() => {
    const m = this.movie();
    return m ? this.watchlistService.watchlistIds().has(m.id) : false;
  });

  readonly ratingClass = computed(() => {
    const r = this.movie()?.vote_average ?? 0;
    if (r >= 7) return 'rating--high';
    if (r >= 5) return 'rating--medium';
    return 'rating--low';
  });

  readonly releaseYear = computed(() => {
    const date = this.movie()?.release_date;
    return date ? date.substring(0, 4) : 'N/A';
  });

  readonly runtimeFormatted = computed(() => {
    const runtime = this.movie()?.runtime;
    if (!runtime) return null;
    const h = Math.floor(runtime / 60);
    const m = runtime % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  });

  ngOnInit(): void {
    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {
        const id = Number(params.get('id'));
        if (id) this.fetchMovie(id);
      });
  }

  goBack(): void {
    this.location.back();
  }

  onAddToWatchlist(): void {
    const m = this.movie();
    if (m) this.watchlistService.toggle(m);
  }

  private fetchMovie(id: number): void {
    this.loading.set(true);
    this.error.set(null);
    this.tmdbApi
      .getMovieDetail(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (movie) => {
          this.movie.set(movie);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Failed to load movie details. Please try again.');
          this.loading.set(false);
        },
      });
  }
}
