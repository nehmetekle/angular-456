import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly baseUrl = environment.apiBaseUrl + 'products/';
  // simple in-memory cache for product list responses keyed by query string
  private _cache: Record<string, { ts: number; data: any }> = {};
  private cacheTTL = 1000 * 60 * 5; // 5 minutes

  constructor(private http: HttpClient) {}

  getProducts(options: {
    page?: number;
    pageSize?: number;
    minRating?: number;
    ordering?: string;
  }): Observable<{ results: Product[]; count?: number } | any> {
    const params = new URLSearchParams();
    if (options.page != null) params.append('page', String(options.page));
    if (options.pageSize != null) params.append('page_size', String(options.pageSize));
    if (options.minRating != null) params.append('min_rating', String(options.minRating));
    if (options.ordering) params.append('ordering', options.ordering);

    const url = this.baseUrl + (params.toString() ? `?${params.toString()}` : '');
    const key = url;
    const cached = this._cache[key];
    const now = Date.now();

    // If cached and fresh enough, emit cached first and revalidate in background
    if (cached && now - cached.ts < this.cacheTTL) {
      // return an observable that emits cached value immediately, then performs a network request
      const http$ = this.http.get(url).pipe();
      // emit cached first, then emit fresh network result when available
      return new Observable((subscriber) => {
        try {
          subscriber.next(cached.data);
        } catch (e) {}
        const sub = http$.subscribe({
          next: (res) => {
            // update cache and push fresh
            this._cache[key] = { ts: Date.now(), data: res };
            subscriber.next(res);
            subscriber.complete();
          },
          error: (err) => subscriber.error(err),
        });
        return () => sub.unsubscribe();
      });
    }

    // no fresh cache: perform request and cache result
    return new Observable((subscriber) => {
      const sub = this.http.get(url).subscribe({
        next: (res) => {
          this._cache[key] = { ts: Date.now(), data: res };
          subscriber.next(res);
          subscriber.complete();
        },
        error: (err) => subscriber.error(err),
      });
      return () => sub.unsubscribe();
    });
  }

  getRating(id: number): Observable<{ rating: number } | any> {
    const url = environment.apiBaseUrl + `products/${id}/rating/`;
    return this.http.get(url);
  }

  getProduct(id: number): Observable<Product | any> {
    const url = environment.apiBaseUrl + `products/${id}/`;
    return this.http.get(url);
  }

  getReviews(productId: number): Observable<any[]> {
    const url = environment.apiBaseUrl + `products/${productId}/reviews/`;
    return this.http.get<any[]>(url);
  }

  postReview(productId: number, payload: { rating: number; comment: string }) {
    const url = environment.apiBaseUrl + `products/${productId}/reviews/`;
    return this.http.post(url, payload);
  }
}
