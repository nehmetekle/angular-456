import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { AuthService } from '../service/auth.service';
import { AuthAction } from './auth.actions';
import { mergeMap, map, catchError, of, tap } from 'rxjs';
import { Router } from '@angular/router';

@Injectable()
export class AuthEffects {
  private actions$ = inject(Actions);
  private authService = inject(AuthService);
  private router = inject(Router);

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthAction.login),
      mergeMap((response) =>
        this.authService.login(response.user).pipe(
          map((tokens) =>
            AuthAction.loginSuccess({ access: tokens.access, refresh: tokens.refresh }),
          ),
          catchError((error) => of(AuthAction.loginFailure({ error }))),
        ),
      ),
    ),
  );

  refreshToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthAction.refreshToken),
      mergeMap(({ refresh }) =>
        this.authService.refresh(refresh).pipe(
          map((response) => AuthAction.refreshSuccess({ access: response.access })),
          catchError((error) => of(AuthAction.loginFailure({ error }))),
        ),
      ),
    ),
  );

  // Navigate to the products page after a successful login
  loginSuccessRedirect$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthAction.loginSuccess),
        tap(() => this.router.navigate(['/app', 'shop', 'products'])),
      ),
    { dispatch: false },
  );

  // persist tokens to localStorage and remove on logout
  persistTokens$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthAction.loginSuccess, AuthAction.refreshSuccess, AuthAction.logout),
        tap((action: any) => {
          try {
            // logout -> remove stored tokens
            if (action && action.type === AuthAction.logout.type) {
              localStorage.removeItem('auth_state');
              return;
            }

            // loginSuccess contains access and refresh; refreshSuccess contains access
            const toSave: any = {};
            if ('access' in action && action.access) toSave.access = action.access;
            if ('refresh' in action && action.refresh) toSave.refresh = action.refresh;
            // if we have at least one token, merge with existing stored state to keep both
            const existingRaw = localStorage.getItem('auth_state');
            let existing = {} as any;
            if (existingRaw) {
              try {
                existing = JSON.parse(existingRaw) || {};
              } catch (e) {
                existing = {};
              }
            }
            const merged = { ...existing, ...toSave };
            // if no tokens remain, remove the key
            if (!merged.access && !merged.refresh) {
              localStorage.removeItem('auth_state');
            } else {
              localStorage.setItem('auth_state', JSON.stringify(merged));
            }
          } catch (e) {
            // ignore localStorage errors
          }
        }),
      ),
    { dispatch: false },
  );
}
