import { createReducer, on } from '@ngrx/store';
import { AuthAction } from './auth.actions';
import { AuthState } from './auth.state';

function loadInitialState(): AuthState {
  try {
    const raw = localStorage.getItem('auth_state');
    if (!raw) return {} as AuthState;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {} as AuthState;
    return {
      access: parsed.access || undefined,
      refresh: parsed.refresh || undefined,
      loading: false,
      error: null,
    } as AuthState;
  } catch (e) {
    return {} as AuthState;
  }
}

const initialState: AuthState = loadInitialState();

export const authReducer = createReducer(
  initialState,
  on(AuthAction.login, (state) => ({ ...state, loading: true, error: null })),
  on(AuthAction.loginSuccess, (state, { access, refresh }) => ({
    ...state,
    loading: false,
    access,
    refresh,
    error: null,
  })),
  on(AuthAction.loginFailure, (state, { error }) => ({ ...state, loading: false, error })),
  on(AuthAction.refreshSuccess, (state, { access }) => ({ ...state, access })),
  on(AuthAction.logout, () => ({})),
);
