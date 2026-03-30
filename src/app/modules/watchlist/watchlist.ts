import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WatchlistService } from './watchlist.service';
import { MovieCardComponent } from '../../shared/components/movie-card/movie-card';
import { Movie } from '../movies/movie.model';

@Component({
  selector: 'app-watchlist',
  imports: [MovieCardComponent, RouterLink],
  templateUrl: './watchlist.html',
  styleUrl: './watchlist.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WatchlistComponent {
  readonly watchlistService = inject(WatchlistService);

  onRemove(movie: Movie): void {
    this.watchlistService.remove(movie.id);
  }
}
