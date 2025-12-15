import { createReducer, on } from '@ngrx/store';
import {
  loadReviews,
  loadReviewsSuccess,
  loadReviewsFailure,
  addReviewSuccess,
} from './reviews.actions';
import { addReviewFailure } from './reviews.actions';

export interface ReviewsState {
  // map productId -> { items, loading, error }
  byProduct: Record<number, { items: any[]; loading?: boolean; error?: any }>;
}

export const initialReviewsState: ReviewsState = { byProduct: {} };

export const reviewsReducer = createReducer(
  initialReviewsState,
  on(loadReviews, (s, { productId }) => ({
    ...s,
    byProduct: {
      ...s.byProduct,
      [productId]: { items: s.byProduct[productId]?.items ?? [], loading: true },
    },
  })),
  on(loadReviewsSuccess, (s, { productId, reviews }) => ({
    ...s,
    byProduct: { ...s.byProduct, [productId]: { items: reviews || [], loading: false } },
  })),
  on(loadReviewsFailure, (s, { productId, error }) => ({
    ...s,
    byProduct: {
      ...s.byProduct,
      [productId]: { items: s.byProduct[productId]?.items ?? [], loading: false, error },
    },
  })),
  on(addReviewSuccess, (s, { productId, review }) => ({
    ...s,
    byProduct: {
      ...s.byProduct,
      [productId]: { items: [review, ...(s.byProduct[productId]?.items ?? [])], loading: false },
    },
  })),
  on(addReviewFailure, (s, { productId, error }) => ({
    ...s,
    byProduct: {
      ...s.byProduct,
      [productId]: { items: s.byProduct[productId]?.items ?? [], loading: false, error },
    },
  })),
);
