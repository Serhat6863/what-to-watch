import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Movie } from '../movie.model';
import { WatchlistService } from '../../watchlist/watchlist.service';

@Component({
  selector: 'app-hero-banner',
  imports: [NgOptimizedImage, RouterLink],
  templateUrl: './hero-banner.html',
  styleUrl: './hero-banner.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroBannerComponent {
  private readonly watchlistService = inject(WatchlistService);

  readonly movie = input.required<Movie>();

  readonly truncatedOverview = computed(() => {
    const overview = this.movie().overview;
    return overview.length > 200 ? overview.substring(0, 200) + '\u2026' : overview;
  });

  readonly releaseYear = computed(() => {
    const date = this.movie().release_date;
    return date ? date.substring(0, 4) : null;
  });

  readonly ratingFormatted = computed(() =>
    this.movie().vote_average.toFixed(1)
  );

  readonly inWatchlist = computed(() =>
    this.watchlistService.watchlistIds().has(this.movie().id)
  );

  toggleWatchlist(): void {
    this.watchlistService.toggle(this.movie());
  }
}
