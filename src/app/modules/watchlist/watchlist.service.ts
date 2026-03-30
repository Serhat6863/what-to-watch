import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Movie } from '../movies/movie.model';

@Injectable({ providedIn: 'root' })
export class WatchlistService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly STORAGE_KEY = 'wtw_watchlist';
  private readonly _watchlist = signal<Movie[]>(this.load());

  readonly watchlist = this._watchlist.asReadonly();
  readonly count = computed(() => this._watchlist().length);
  readonly watchlistIds = computed(() => new Set(this._watchlist().map(m => m.id)));

  add(movie: Movie): void {
    if (this.watchlistIds().has(movie.id)) return;
    this._watchlist.update(list => [...list, movie]);
    this.save();
  }

  remove(id: number): void {
    this._watchlist.update(list => list.filter(m => m.id !== id));
    this.save();
  }

  toggle(movie: Movie): void {
    if (this.watchlistIds().has(movie.id)) {
      this.remove(movie.id);
    } else {
      this.add(movie);
    }
  }

  private load(): Movie[] {
    if (!this.isBrowser) return [];
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? (JSON.parse(data) as Movie[]) : [];
    } catch {
      return [];
    }
  }

  private save(): void {
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this._watchlist()));
    } catch {
      // Storage quota exceeded or unavailable
    }
  }
}
