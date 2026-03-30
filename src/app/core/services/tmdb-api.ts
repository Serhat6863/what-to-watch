import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Movie, MovieDetail, MovieResponse } from '../../modules/movies/movie.model';

@Injectable({ providedIn: 'root' })
export class TmdbApiService {
  private readonly http = inject(HttpClient);

  private readonly headers = new HttpHeaders({
    Authorization: `Bearer ${environment.tmdbApiKey}`,
    accept: 'application/json',
  });

  private get<T>(path: string, params: Record<string, string> = {}): Observable<T> {
    return this.http.get<T>(`${environment.tmdbApiUrl}${path}`, {
      headers: this.headers,
      params: { language: 'fr-FR', ...params },
    });
  }

  getTrendingMovies(): Observable<MovieResponse> {
    return this.get<MovieResponse>('/trending/movie/week');
  }

  searchMovies(query: string, page = 1): Observable<MovieResponse> {
    return this.get<MovieResponse>('/search/movie', {
      query,
      page: String(page),
    });
  }

  getMovieDetail(id: number): Observable<MovieDetail> {
    return this.get<MovieDetail>(`/movie/${id}`);
  }

  getMoviesByGenre(genreId: number, page = 1): Observable<MovieResponse> {
    return this.get<MovieResponse>('/discover/movie', {
      with_genres: String(genreId),
      page: String(page),
    });
  }
}
