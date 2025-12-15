import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, switchMap, of } from 'rxjs';
import { ReviewsService } from '../service/reviews.service';
import {
  loadReviews,
  loadReviewsSuccess,
  loadReviewsFailure,
  addReview,
  addReviewSuccess,
  addReviewFailure,
} from './reviews.actions';

@Injectable()
export class ReviewsEffects {
  load$!: any;
  add$!: any;

  constructor(
    private actions$: Actions,
    private reviewsService: ReviewsService,
  ) {
    try {
      this.load$ = createEffect(() =>
        this.actions$.pipe(
          ofType(loadReviews),
          switchMap(({ productId }) =>
            (this.reviewsService?.getReviews(productId) ?? of([])).pipe(
              map((reviews) => loadReviewsSuccess({ productId, reviews })),
              catchError((err) => of(loadReviewsFailure({ productId, error: err }))),
            ),
          ),
        ),
      );

      this.add$ = createEffect(() =>
        this.actions$.pipe(
          ofType(addReview),
          switchMap(({ productId, rating, comment }) =>
            (this.reviewsService?.postReview(productId, { rating, comment }) ?? of(null)).pipe(
              map((review: any) => addReviewSuccess({ productId, review })),
              catchError((err) => of(addReviewFailure({ productId, error: err }))),
            ),
          ),
        ),
      );
    } catch {}
  }
}
