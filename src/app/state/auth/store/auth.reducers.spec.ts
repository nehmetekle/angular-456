import { authReducer } from './auth.reducers';
import { AuthAction } from './auth.actions';

describe('authReducer', () => {
  it('loginSuccess stores tokens', () => {
    const access = 'access-token';
    const refresh = 'refresh-token';
    const state: any = authReducer(undefined as any, AuthAction.loginSuccess({ access, refresh }));
    expect(state.access).toBe(access);
    expect(state.refresh).toBe(refresh);
    expect(state.loading).toBeFalse();
    expect(state.error).toBeNull();
  });

  it('loginFailure stores error', () => {
    const error = { detail: 'Bad creds' };
    const state: any = authReducer(undefined as any, AuthAction.loginFailure({ error }));
    expect(state.error).toEqual(error);
    expect(state.loading).toBeFalse();
  });
});
