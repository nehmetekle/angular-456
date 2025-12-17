import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, ReplaySubject, of, throwError } from 'rxjs';
import { AuthEffects } from './auth.effects';
import { AuthService } from '../service/auth.service';
import { AuthAction } from './auth.actions';
import { Router } from '@angular/router';

describe('AuthEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: AuthEffects;
  let authService: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    const authSpy = jasmine.createSpyObj('AuthService', ['login', 'refresh']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        AuthEffects,
        provideMockActions(() => actions$ as unknown as Observable<any>),
        { provide: AuthService, useValue: authSpy },
        { provide: Router, useValue: routerSpy },
      ],
    });

    effects = TestBed.inject(AuthEffects);
    authService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    actions$ = new ReplaySubject<any>(1);
  });

  it('login → success', (done) => {
    const tokens = { access: 'a', refresh: 'r' };
    authService.login.and.returnValue(of(tokens));

    effects.login$.subscribe((action) => {
      expect(action).toEqual(AuthAction.loginSuccess(tokens));
      done();
    });

    actions$.next(AuthAction.login({ user: { username: 'u', password: 'p' } as any }));
  });

  it('login → failure', (done) => {
    const error = new Error('invalid');
    authService.login.and.returnValue(throwError(() => error));

    effects.login$.subscribe((action) => {
      expect(action).toEqual(AuthAction.loginFailure({ error }));
      done();
    });

    actions$.next(AuthAction.login({ user: { username: 'u', password: 'p' } as any }));
  });
});
