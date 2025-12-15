import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { CartAction } from './cart.actions';
import { CartService } from '../service/cart.service';
import { UserAction } from '../../user/store/user.actions';
import { loadAdminStats } from '../../admin/store/admin.actions';
import { mergeMap, map, catchError, of, tap, take, debounceTime } from 'rxjs';
import { Store } from '@ngrx/store';
import { selectCartState } from './cart.selectors';

@Injectable()
export class CartEffects {
  private actions$ = inject(Actions);
  private cartService = inject(CartService);
  private store = inject(Store);

  validateCart$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartAction.validateCart),
      mergeMap(({ items, coupon, shippingMethod }: any) => {
        // normalize items to API shape: { product_id, quantity }
        const apiItems = (items || []).map((it: any) => ({
          product_id: it?.product?.id ?? it?.product_id ?? it?.id,
          quantity: it?.quantity ?? it?.qty ?? 0,
        }));
        return this.cartService.validateCart({ items: apiItems, coupon, shippingMethod }).pipe(
          map((res: any) => CartAction.validateCartSuccess({ summary: res })),
          catchError((error) => of(CartAction.validateCartFailure({ error }))),
        );
      }),
    ),
  );

  createOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartAction.createOrder),
      mergeMap(({ payload }: any) => {
        // normalize order items to API shape if necessary
        const items = (payload?.items || []).map((it: any) => ({
          product_id: it?.product?.id ?? it?.product_id ?? it?.id,
          quantity: it?.quantity ?? it?.qty ?? 0,
        }));
        const apiPayload = { ...payload, items };
        return this.cartService.createOrder(apiPayload).pipe(
          map((res: any) => {
            try {
              console.log('[CartEffects] createOrder response', res);
            } catch (e) {}
            return CartAction.createOrderSuccess({ order: res });
          }),
          catchError((error) => of(CartAction.createOrderFailure({ error }))),
        );
      }),
    ),
  );

  // After a successful order, refresh user orders and admin stats so UI reflects new data
  createOrderSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartAction.createOrderSuccess),
      mergeMap(() => {
        try {
          console.log('[CartEffects] dispatching loadOrders and loadAdminStats');
        } catch (e) {}
        return [UserAction.loadOrders(), loadAdminStats()];
      }),
    ),
  );

  // Persist cart to localStorage on local modifications (store full cart state)
  persistCart$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          CartAction.addItem,
          CartAction.removeItem,
          CartAction.updateQuantity,
          CartAction.clearCart,
          CartAction.applyCoupon,
          CartAction.removeCoupon,
          CartAction.setShippingMethod,
          CartAction.validateCartSuccess,
        ),
        debounceTime(200),
        mergeMap(() =>
          this.store.select(selectCartState).pipe(
            take(1),
            tap((state) => {
              try {
                localStorage.setItem('cart_state', JSON.stringify(state));
              } catch (e) {
                // ignore
              }
            }),
          ),
        ),
      ),
    { dispatch: false },
  );
}
