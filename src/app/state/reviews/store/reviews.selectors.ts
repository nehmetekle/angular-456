import { createSelector } from '@ngrx/store';

const selectReviewsFeature = (state: any) => state.reviews || { byProduct: {} };

export const selectReviewsByProduct = (productId: number) =>
  createSelector(selectReviewsFeature, (s: any) => s.byProduct?.[productId]?.items ?? []);
export const selectAverageRating = (productId: number) =>
  createSelector(selectReviewsByProduct(productId), (items: any[]) => {
    if (!items || items.length === 0) return 0;
    const sum = items.reduce((s, r) => s + (r.rating || 0), 0);
    return +(sum / items.length).toFixed(2);
  });

export const selectReviewsError = (productId: number) =>
  createSelector(selectReviewsFeature, (s: any) => s.byProduct?.[productId]?.error ?? null);

export const selectReviewsLoading = (productId: number) =>
  createSelector(selectReviewsFeature, (s: any) => !!s.byProduct?.[productId]?.loading);
