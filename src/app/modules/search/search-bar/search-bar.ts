import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NgOptimizedImage } from '@angular/common';
import { catchError, debounceTime, distinctUntilChanged, of, switchMap } from 'rxjs';
import { TmdbApiService } from '../../../core/services/tmdb-api';
import { Movie } from '../../movies/movie.model';

@Component({
  selector: 'app-search-bar',
  imports: [ReactiveFormsModule, NgOptimizedImage],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'onDocumentClick($event)',
  },
})
export class SearchBarComponent {
  private readonly tmdbApi = inject(TmdbApiService);
  private readonly router = inject(Router);
  private readonly elementRef = inject(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly results = signal<Movie[]>([]);
  readonly loading = signal(false);
  readonly isOpen = signal(false);
  readonly activeIndex = signal(-1);

  readonly query = toSignal(this.searchControl.valueChanges, { initialValue: '' });

  constructor() {
    this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((q) => {
          if (q.trim().length < 2) {
            this.results.set([]);
            this.isOpen.set(false);
            this.loading.set(false);
            return of(null);
          }
          this.loading.set(true);
          return this.tmdbApi
            .searchMovies(q)
            .pipe(catchError(() => of(null)));
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response) => {
        this.loading.set(false);
        if (!response) return;
        this.results.set(response.results.slice(0, 8));
        this.isOpen.set(response.results.length > 0);
        this.activeIndex.set(-1);
      });
  }

  onKeydown(event: KeyboardEvent): void {
    if (!this.isOpen()) return;
    const max = this.results().length - 1;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.activeIndex.update((i) => Math.min(i + 1, max));
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.activeIndex.update((i) => Math.max(i - 1, -1));
        break;
      case 'Enter': {
        const idx = this.activeIndex();
        if (idx >= 0) this.selectMovie(this.results()[idx]);
        break;
      }
      case 'Escape':
        this.close();
        break;
    }
  }

  onInputFocus(): void {
    if (this.results().length > 0) {
      this.isOpen.set(true);
    }
  }

  selectMovie(movie: Movie): void {
    this.router.navigate(['/movies', movie.id]);
    this.searchControl.setValue('');
    this.results.set([]);
    this.close();
  }

  clear(): void {
    this.searchControl.setValue('');
    this.results.set([]);
    this.close();
  }

  onDocumentClick(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.close();
    }
  }

  private close(): void {
    this.isOpen.set(false);
    this.activeIndex.set(-1);
  }
}
