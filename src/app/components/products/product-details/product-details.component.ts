import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WishlistButtonComponent } from '../../wishlist/wishlist-button/wishlist-button.component';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProductService } from '../../../state/products/service/product.service';
import { Store } from '@ngrx/store';
import { loadReviews, addReview } from '../../../state/reviews/store/reviews.actions';
import {
  selectReviewsByProduct,
  selectAverageRating,
  selectReviewsError,
  selectReviewsLoading,
} from '../../../state/reviews/store/reviews.selectors';
import { selectIsAuthenticated } from '../../../state/auth/store/auth.selectors';
import { BehaviorSubject, combineLatest, map, Observable } from 'rxjs';
import { CartAction } from '../../../state/cart/store/cart.actions';
import { ToastService } from '../../../services/toast.service';
import { ProductsAction } from '../../../state/products/store/products.actions';

@Component({
  standalone: true,
  selector: 'app-product-details',
  imports: [CommonModule, RouterModule, WishlistButtonComponent, FormsModule],
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private store = inject(Store);
  private toast = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);

  product: any | null = null;
  trackByReview(_idx: number, r: any) {
    return r?.id ?? r?.createdAt ?? (r?.user?.username || r?.comment);
  }

  loading = false;
  error: any = null;
  reviews$!: Observable<any[]>;
  reviewsFiltered$!: Observable<any[]>;
  averageRating$!: Observable<number>;
  loading$!: Observable<boolean>;
  addError$!: Observable<any>;
  isAuthenticated$!: Observable<boolean>;

  // UI state
  reviewText = '';
  reviewRating = 5;
  private filter$ = new BehaviorSubject<number>(0);
  private sort$ = new BehaviorSubject<string>('recent');

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    console.log('[ProductDetails] route id=', id);
    if (!id) {
      try {
        this.toast.show('Product not found');
      } catch {}
      this.loading = false;
      // navigate back to products listing
      try {
        this.router.navigate(['/app', 'shop', 'products']);
      } catch {}
      return;
    }
    this.fetchProduct(id);
  }

  fetchProduct(id: number) {
    this.loading = true;
    this.error = null;
    const timeout = setTimeout(() => {
      if (this.loading) {
        this.loading = false;
        this.error = { detail: 'Server did not respond in time' };
        try {
          this.cdr.markForCheck();
        } catch {}
      }
    }, 5000);

    this.productService.getProduct(id).subscribe(
      (p: any) => {
        clearTimeout(timeout);
        this.product = p;
        this.loading = false;
        try {
          this.cdr.markForCheck();
        } catch {}
        try {
          this.store.dispatch(loadReviews({ productId: this.product.id }));
          this.reviews$ = this.store.select(selectReviewsByProduct(this.product.id));
          this.averageRating$ = this.store.select(selectAverageRating(this.product.id));
          this.loading$ = this.store.select(selectReviewsLoading(this.product.id));
          this.addError$ = this.store.select(selectReviewsError(this.product.id));
          this.isAuthenticated$ = this.store.select(selectIsAuthenticated as any);

          this.reviewsFiltered$ = combineLatest([this.reviews$, this.filter$, this.sort$]).pipe(
            map(([items, filter, sort]) => {
              let out = Array.isArray(items) ? [...items] : [];
              if (filter && filter > 0)
                out = out.filter((r) => Number(r.rating) === Number(filter));
              if (sort === 'highest') out.sort((a, b) => (b.rating || 0) - (a.rating || 0));
              else
                out.sort(
                  (a, b) =>
                    (new Date(b.createdAt).getTime() || 0) - (new Date(a.createdAt).getTime() || 0),
                );
              return out;
            }),
          );
        } catch {}
      },
      (err) => {
        try {
          clearTimeout(timeout);
        } catch {}
        this.error = err;
        this.loading = false;
        try {
          this.cdr.markForCheck();
        } catch {}
      },
    );
  }

  retryFetch() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) return;
    this.fetchProduct(id);
  }

  addToCart() {
    if (!this.product) return;
    this.store.dispatch(CartAction.addItem({ product: this.product, quantity: 1 }));
    this.store.dispatch(ProductsAction.adjustStock({ productId: this.product.id, delta: -1 }));
    try {
      this.toast.show(`${this.product.name} added to cart`);
    } catch {}
  }

  submitReview() {
    if (!this.product) return;
    this.store.dispatch(
      addReview({
        productId: this.product.id,
        rating: this.reviewRating,
        comment: this.reviewText,
      }),
    );
    this.reviewText = '';
    this.reviewRating = 5;
  }

  setFilter(n: number) {
    this.filter$.next(n);
  }

  setSort(s: string) {
    this.sort$.next(s);
  }

  getDisplayName(r: any): string {
    const candidate = r?.user?.username ?? r?.user?.fullName ?? 'User';
    return String(candidate);
  }

  initials(r: any): string {
    const name = this.getDisplayName(r);
    return name.slice(0, 2).toUpperCase();
  }
}
