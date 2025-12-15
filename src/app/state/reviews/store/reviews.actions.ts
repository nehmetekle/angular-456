import { createAction, props } from '@ngrx/store';

export const loadReviews = createAction('[Reviews] Load', props<{ productId: number }>());
export const loadReviewsSuccess = createAction(
  '[Reviews] Load Success',
  props<{ productId: number; reviews: any[] }>(),
);
export const loadReviewsFailure = createAction(
  '[Reviews] Load Failure',
  props<{ productId: number; error: any }>(),
);

export const addReview = createAction(
  '[Reviews] Add',
  props<{ productId: number; rating: number; comment: string }>(),
);
export const addReviewSuccess = createAction(
  '[Reviews] Add Success',
  props<{ productId: number; review: any }>(),
);
export const addReviewFailure = createAction(
  '[Reviews] Add Failure',
  props<{ productId: number; error: any }>(),
);
