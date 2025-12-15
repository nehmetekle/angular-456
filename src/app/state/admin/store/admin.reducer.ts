import { createReducer, on } from '@ngrx/store';
import * as AdminAction from './admin.actions';

export interface AdminState {
  stats: any | null;
  loading: boolean;
  error: any | null;
}

export const initialAdminState: AdminState = {
  stats: null,
  loading: false,
  error: null,
};

export const adminReducer = createReducer(
  initialAdminState,
  on(AdminAction.loadAdminStats, (s) => ({ ...s, loading: true, error: null })),
  on(AdminAction.loadAdminStatsSuccess, (s, { stats }) => ({ ...s, loading: false, stats })),
  on(AdminAction.loadAdminStatsFailure, (s, { error }) => ({ ...s, loading: false, error })),
);
