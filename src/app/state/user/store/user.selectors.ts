import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UserState } from './user.state';

const selectUserFeature = createFeatureSelector<any>('user');

export const selectUserState = createSelector(
  selectUserFeature,
  (s: UserState) => s || ({} as UserState),
);
export const selectUser = createSelector(selectUserState, (s: any) => ({
  id: s.id,
  username: s.username,
  email: s.email,
  fullName: s.fullName,
  defaultAddress: s.defaultAddress,
  preferences: s.preferences,
}));
export const selectUserLoading = createSelector(selectUserState, (s: any) => !!s.loading);
export const selectUserError = createSelector(selectUserState, (s: any) => s.error ?? null);
export const selectUserOrders = createSelector(selectUserState, (s: any) => s.ordersList ?? []);
export const selectSelectedOrder = createSelector(
  selectUserState,
  (s: any) => s.selectedOrder ?? null,
);

// selector factory: orders by status
export const selectOrdersByStatus = (status: string) =>
  createSelector(selectUserOrders, (orders: any[]) =>
    (orders || []).filter((o) => String(o.status) === String(status)),
  );
