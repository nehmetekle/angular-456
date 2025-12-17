import { Injectable, inject } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectCartTotalItems } from '../store/cart.selectors';
import { take, map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class CheckoutGuard implements CanActivate {
  private store = inject(Store);
  private router = inject(Router);

  canActivate() {
    return this.store.select(selectCartTotalItems).pipe(
      take(1),
      map((count) => {
        if (count && count > 0) return true;
        // redirect to cart if empty
        try {
          this.router.navigate(['/app', 'shop', 'cart']);
        } catch {}
        return false;
      }),
    );
  }
}
