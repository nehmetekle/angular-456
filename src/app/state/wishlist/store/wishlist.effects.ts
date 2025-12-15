import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Actions, createEffect, ofType, ROOT_EFFECTS_INIT } from '@ngrx/effects';
import { catchError, concatMap, forkJoin, map, of, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { WishlistHydrate, WishlistAdd, WishlistRemove, WishlistToggle } from './wishlist.actions';
import { ProductService } from '../../products/service/product.service';

const API = environment.apiBaseUrl;

@Injectable()
export class WishlistEffects {
  load$: any;
  sync$: any;

  constructor(
    private actions$: Actions,
    private http: HttpClient,
    private productService: ProductService,
  ) {
    // On app start, fetch wishlist ids then load product details and hydrate store
    this.load$ = createEffect(() =>
      this.actions$.pipe(
        ofType(ROOT_EFFECTS_INIT),
        switchMap(() => {
          try {
            const req = this.http?.get<number[]>(`${API}me/wishlist/`);
            if (!req) return of(WishlistHydrate({ items: [] }));
            return req.pipe(
              switchMap((ids: number[] | any) => {
                const list = Array.isArray(ids) ? ids : [];
                if (!list.length) return of(WishlistHydrate({ items: [] }));
                const calls = list.map((id) =>
                  this.productService ? this.productService.getProduct(Number(id)) : of(null),
                );
                return forkJoin(calls).pipe(
                  map((products) =>
                    WishlistHydrate({ items: (products as any[]).filter(Boolean) }),
                  ),
                );
              }),
              catchError(() => of(WishlistHydrate({ items: [] }))),
            );
          } catch (e) {
            return of(WishlistHydrate({ items: [] }));
          }
        }),
      ),
    );

    // Sync wishlist changes to server (non-blocking optimistic sync)
    this.sync$ = createEffect(
      () =>
        this.actions$.pipe(
          ofType(WishlistAdd, WishlistRemove, WishlistToggle),
          concatMap((action: any) => {
            try {
              const productId = action.product?.id ?? action.productId;
              const act =
                action.type === WishlistAdd.type
                  ? 'add'
                  : action.type === WishlistRemove.type
                    ? 'remove'
                    : 'toggle';
              const req = this.http?.post(`${API}me/wishlist/`, { productId, action: act });
              return req ? req.pipe(catchError(() => of(null))) : of(null);
            } catch (e) {
              return of(null);
            }
          }),
        ),
      { dispatch: false },
    );
  }
}
