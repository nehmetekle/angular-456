import { Component, inject, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WishlistButtonComponent } from '../../wishlist/wishlist-button/wishlist-button.component';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { map, Subject, debounceTime, distinctUntilChanged, takeUntil, take } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { Product } from '../../../state/products/models/product.model';
import { ProductsAction } from '../../../state/products/store/products.actions';
import { CartAction } from '../../../state/cart/store/cart.actions';
import { ToastService } from '../../../services/toast.service';
import {
  selectProductsData,
  selectProductsError,
  selectProductsLoading,
  selectProductsCount,
  selectSelectedProduct,
  selectSelectedRating,
  selectProductsLastRequest,
} from '../../../state/products/store/products.selectors';

@Component({
  standalone: true,
  selector: 'app-products-page',
  imports: [CommonModule, RouterModule, WishlistButtonComponent],
  templateUrl: './products-page.component.html',
  styleUrls: ['./products-page.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsPageComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  products$: Observable<Product[]> = this.store.select(selectProductsData);
  loading$: Observable<boolean> = this.store.select(selectProductsLoading);
  error$: Observable<any> = this.store.select(selectProductsError);
  selectedId$: Observable<number | null> = this.store.select(selectSelectedProduct);
  selectedRating$: Observable<number | null> = this.store.select(selectSelectedRating);
  count$: Observable<number> = this.store.select(selectProductsCount as any);

  // pagination state
  page = 1;
  pageSize = 10;
  // filters
  minRating = 0;
  ordering = '-created_at';
  private params$ = new Subject<any>();
  private destroy$ = new Subject<void>();
  lastRequest$: Observable<any> = this.store.select(selectProductsLastRequest as any);
  totalPages$: Observable<number> = this.count$.pipe(
    map((c) => Math.max(1, Math.ceil(c / this.pageSize))),
  );

  ngOnInit(): void {
    // Listen to query params (Back/Forward should restore state)
    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe((qp) => {
      const page = Math.max(1, Number(qp['page'] || 1));
      const pageSize = Number(qp['pageSize'] || qp['page_size'] || this.pageSize);
      const minRating =
        qp['minRating'] != null
          ? Number(qp['minRating'])
          : qp['min_rating'] != null
            ? Number(qp['min_rating'])
            : this.minRating;
      const ordering = qp['ordering'] || this.ordering;

      this.page = page;
      this.pageSize = pageSize || this.pageSize;
      this.minRating = isNaN(minRating) ? this.minRating : minRating;
      this.ordering = ordering;

      // dispatch load for restored state
      this.store.dispatch(
        ProductsAction.loadProducts({
          page: this.page,
          pageSize: this.pageSize,
          minRating: this.minRating,
          ordering: this.ordering,
        }),
      );
    });

    // params stream for user-driven filter changes (debounced)
    this.params$
      .pipe(
        debounceTime(360),
        distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
        takeUntil(this.destroy$),
      )
      .subscribe((p) => {
        // update URL (push history) - leave unspecified keys out
        const qp: any = {};
        if (p.page) qp.page = p.page;
        if (p.pageSize) qp.pageSize = p.pageSize;
        if (p.minRating != null) qp.minRating = p.minRating;
        if (p.ordering) qp.ordering = p.ordering;
        try {
          this.router.navigate([], { queryParams: qp });
        } catch {}
        this.store.dispatch(ProductsAction.loadProducts(p));
      });

    // initial load if no query params present
    const initQP = this.route.snapshot.queryParams || {};
    if (!initQP || Object.keys(initQP).length === 0) this.loadPage(1);
  }

  showRating(id: number) {
    this.store.dispatch(ProductsAction.selectProduct({ id }));
  }

  addToCart(product: Product) {
    this.store.dispatch(CartAction.addItem({ product, quantity: 1 }));
    this.store.dispatch(ProductsAction.adjustStock({ productId: product.id, delta: -1 }));
    try {
      this.toast.show(`${product.name} added to cart`);
    } catch {}
  }

  // transient UI feedback when item added
  addedMessage = '';
  recentlyAddedId: number | null = null;
  addToCartWithFeedback(product: Product) {
    this.store.dispatch(CartAction.addItem({ product, quantity: 1 }));
    this.store.dispatch(ProductsAction.adjustStock({ productId: product.id, delta: -1 }));
    try {
      this.toast.show(`${product.name} added to cart`);
    } catch {}
    this.addedMessage = `${product.name} added to cart`;
    setTimeout(() => (this.addedMessage = ''), 1800);
    this.recentlyAddedId = product.id;
    setTimeout(() => (this.recentlyAddedId = null), 360);
  }

  loadPage(page: number) {
    this.page = Math.max(1, page);
    // immediate dispatch for paging
    const payload = {
      page: this.page,
      pageSize: this.pageSize,
      minRating: this.minRating,
      ordering: this.ordering,
    };
    try {
      this.router.navigate([], { queryParams: { page: this.page } });
    } catch {}
    this.store.dispatch(ProductsAction.loadProducts(payload));
    // refresh totalPages$ in case pageSize changed
    this.totalPages$ = this.count$.pipe(map((c) => Math.max(1, Math.ceil(c / this.pageSize))));
  }

  prevPage() {
    if (this.page > 1) this.loadPage(this.page - 1);
  }

  nextPage(totalPages: number) {
    if (this.page < totalPages) this.loadPage(this.page + 1);
  }

  changePageSize(size: number) {
    this.pageSize = size;
    // page size change should reset to first page and update URL + dispatch after debounce
    this.page = 1;
    this.params$.next({
      page: this.page,
      pageSize: this.pageSize,
      minRating: this.minRating,
      ordering: this.ordering,
    });
  }

  // called from template when filters change
  onMinRatingChange(v: number) {
    this.minRating = Number(v) || 0;
    this.page = 1;
    this.params$.next({
      page: this.page,
      pageSize: this.pageSize,
      minRating: this.minRating,
      ordering: this.ordering,
    });
  }

  onOrderingChange(v: string) {
    this.ordering = v || '';
    this.page = 1;
    this.params$.next({
      page: this.page,
      pageSize: this.pageSize,
      minRating: this.minRating,
      ordering: this.ordering,
    });
  }

  retryLast() {
    // re-dispatch lastRequest from store if present, otherwise dispatch current params
    this.lastRequest$.pipe(take(1)).subscribe((r) => {
      if (r) this.store.dispatch(ProductsAction.loadProducts(r));
      else
        this.store.dispatch(
          ProductsAction.loadProducts({
            page: this.page,
            pageSize: this.pageSize,
            minRating: this.minRating,
            ordering: this.ordering,
          }),
        );
    });
  }

  ngOnDestroy(): void {
    try {
      this.destroy$.next();
      this.destroy$.complete();
    } catch {}
  }

  trackById(_idx: number, item: Product) {
    return item?.id;
  }
}
