import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { DecimalPipe, NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Movie } from '../../../modules/movies/movie.model';

@Component({
  selector: 'app-movie-card',
  imports: [NgOptimizedImage, DecimalPipe, RouterLink],
  templateUrl: './movie-card.html',
  styleUrl: './movie-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovieCardComponent {
  readonly movie = input.required<Movie>();
  readonly inWatchlist = input(false);
  readonly addToWatchlist = output<Movie>();

  readonly releaseYear = computed(() => {
    const date = this.movie().release_date;
    return date ? date.substring(0, 4) : 'N/A';
  });

  readonly ratingClass = computed(() => {
    const r = this.movie().vote_average;
    if (r >= 7) return 'rating--high';
    if (r >= 5) return 'rating--medium';
    return 'rating--low';
  });

  onAddToWatchlist(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.addToWatchlist.emit(this.movie());
  }
}
