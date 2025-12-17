import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap, map } from 'rxjs/operators';
import { ToastService } from '../../services/toast.service';
import { AuthAction } from '../auth/store/auth.actions';
import { ProductsAction } from '../products/store/products.actions';
import { CartAction } from '../cart/store/cart.actions';
import { addReviewSuccess, addReviewFailure } from '../reviews/store/reviews.actions';

@Injectable()
export class NotificationsEffects {
  private actions$ = inject(Actions);
  private toast = inject(ToastService);

  // Login failure
  loginFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthAction.loginFailure),
        tap(({ error }: any) => {
          const msg =
            error?.detail || error?.message || 'Unable to login. Please check credentials.';
          try {
            this.toast.show(`Login failed: ${msg}`);
          } catch {}
        }),
      ),
    { dispatch: false },
  );

  // Product list fetch failure
  productsFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProductsAction.loadProductsFailure),
        tap(({ error }: any) => {
          const msg = error?.detail || error?.message || '';
          try {
            this.toast.show(`Failed to load products. ${msg}`);
          } catch {}
        }),
      ),
    { dispatch: false },
  );

  // Cart validation failure (e.g., insufficient stock)
  validateCartFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CartAction.validateCartFailure),
        tap(({ error }: any) => {
          const msg = error?.detail || error?.message || 'Checkout validation failed.';
          try {
            if (String(msg).toLowerCase().includes('stock')) {
              this.toast.show('Some items are out of stock or exceed available quantity.');
            } else {
              this.toast.show(`Cart validation failed: ${msg}`);
            }
          } catch {}
        }),
      ),
    { dispatch: false },
  );

  // Order creation failure
  createOrderFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CartAction.createOrderFailure),
        tap(({ error }: any) => {
          const msg = error?.detail || error?.message || 'Failed to place order.';
          try {
            this.toast.show(`Order failed: ${msg}`);
          } catch {}
        }),
      ),
    { dispatch: false },
  );

  // Review add success/failure
  reviewSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(addReviewSuccess),
        tap(() => {
          try {
            this.toast.show('Review submitted — thanks for your feedback!');
          } catch {}
        }),
      ),
    { dispatch: false },
  );

  reviewFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(addReviewFailure),
        tap(({ error }: any) => {
          const msg = error?.detail || error?.message || 'Failed to submit review.';
          try {
            this.toast.show(`Review failed: ${msg}`);
          } catch {}
        }),
      ),
    { dispatch: false },
  );
}
