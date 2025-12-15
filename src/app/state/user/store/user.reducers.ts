import { createReducer, on } from '@ngrx/store';
import { UserAction } from './user.actions';
import { UserState, initialUserState } from './user.state';

const initial: UserState = initialUserState;

export const userReducer = createReducer(
  initial,
  on(UserAction.loadUser, (s) => ({ ...s, loading: true })),
  on(UserAction.loadUserSuccess, (_s, { user }) => ({ ...user, loading: false })),
  on(UserAction.loadUserFailure, (s, { error }) => ({ ...s, loading: false, error })),

  on(UserAction.updateUser, (s) => ({ ...s, loading: true })),
  on(UserAction.updateUserSuccess, (_s, { user }) => ({ ...user, loading: false })),
  on(UserAction.updateUserFailure, (s, { error }) => ({ ...s, loading: false, error })),

  on(UserAction.loadOrders, (s) => ({ ...s, loading: true })),
  on(UserAction.loadOrdersSuccess, (s, { orders }) => ({
    ...s,
    loading: false,
    ordersList: orders,
  })),
  on(UserAction.loadOrdersFailure, (s, { error }) => ({ ...s, loading: false, error })),

  on(UserAction.loadOrder, (s) => ({ ...s, loading: true })),
  on(UserAction.loadOrderSuccess, (s, { order }) => ({
    ...s,
    loading: false,
    selectedOrder: order,
  })),
  on(UserAction.loadOrderFailure, (s, { error }) => ({ ...s, loading: false, error })),
);
