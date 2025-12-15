import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ReviewsService {
  private readonly base = environment.apiBaseUrl + 'products/';
  constructor(private http: HttpClient) {}

  getReviews(productId: number) {
    return this.http.get<any[]>(`${this.base}${productId}/reviews/`);
  }

  postReview(productId: number, payload: { rating: number; comment: string }) {
    return this.http.post(`${this.base}${productId}/reviews/`, payload);
  }
}
