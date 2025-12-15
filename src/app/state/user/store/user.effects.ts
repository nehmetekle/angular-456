import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { UserAction } from './user.actions';
import { UserService } from '../service/user.service';
import { mergeMap, map, catchError, of, tap } from 'rxjs';
import { Store } from '@ngrx/store';

@Injectable()
export class UserEffects {
  private actions$ = inject(Actions);
  private userService = inject(UserService);
  private store = inject(Store);

  loadUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserAction.loadUser),
      mergeMap(() =>
        this.userService.me().pipe(
          map((user) => UserAction.loadUserSuccess({ user })),
          catchError((error) => of(UserAction.loadUserFailure({ error }))),
        ),
      ),
    ),
  );

  updateUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserAction.updateUser),
      mergeMap(({ patch }) =>
        this.userService.update(patch).pipe(
          map((user) => UserAction.updateUserSuccess({ user })),
          catchError((error) => of(UserAction.updateUserFailure({ error }))),
        ),
      ),
    ),
  );

  loadOrders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserAction.loadOrders),
      mergeMap(() =>
        this.userService.orders().pipe(
          map((orders) => UserAction.loadOrdersSuccess({ orders })),
          catchError((error) => of(UserAction.loadOrdersFailure({ error }))),
        ),
      ),
    ),
  );

  loadOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserAction.loadOrder),
      mergeMap(({ id }) =>
        this.userService.orderDetail(id).pipe(
          map((order) => UserAction.loadOrderSuccess({ order })),
          catchError((error) => of(UserAction.loadOrderFailure({ error }))),
        ),
      ),
    ),
  );
}
