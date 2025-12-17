import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectWishlistItems } from '../../../state/wishlist/store/wishlist.selectors';
import { WishlistRemove } from '../../../state/wishlist/store/wishlist.actions';
import { CartAction } from '../../../state/cart/store/cart.actions';
import { ToastService } from '../../../services/toast.service';
@Component({
  standalone: true,
  selector: 'app-wishlist-page',
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wishlist-page">
      <div class="page-header">
        <h2>Your Favorites</h2>
        <div class="meta" *ngIf="items$ | async as items">{{ items?.length || 0 }} items</div>
      </div>

      <div *ngIf="items$ | async as items">
        <div *ngIf="items.length > 0; else emptyState">
          <div class="cards">
            <div class="card" *ngFor="let p of items; trackBy: trackById">
              <div class="thumb">
                <img [src]="p.image || '/assets/avif-test-image.avif'" [alt]="p.name || 'Product'" />
              </div>
              <div class="info">
                <div class="name">{{ p.name }}</div>
                <div class="price">{{ p.price | currency }}</div>
                <div class="actions">
                  <button (click)="addToCart(p)" class="btn primary">Add to cart</button>
                  <button (click)="remove(p.id)" class="btn ghost">Remove</button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <ng-template #emptyState>
          <div class="empty">
            <div class="emoji">♡</div>
            <h3>No favorites yet</h3>
            <p>Add items you love and they will appear here.</p>
            <a routerLink="/app/shop/products" class="btn primary">Browse products</a>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [
    `
      .wishlist-page {
        padding: 12px 6px;
        color: var(--text);
      }
      .page-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
      }
      .meta {
        color: var(--muted);
      }
      .cards {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
        gap: 14px;
      }
      .card {
        display: grid;
        grid-template-rows: auto auto 1fr;
        gap: 10px;
        padding: 14px;
        border-radius: 14px;
        background: linear-gradient(150deg, #0b162a, #0f1d34);
        border: 1px solid rgba(255, 255, 255, 0.08);
        box-shadow: 0 12px 45px rgba(5, 9, 19, 0.55);
      }
      .thumb img {
        width: 100%;
        height: 140px;
        object-fit: cover;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.06);
        background: rgba(255, 255, 255, 0.02);
      }
      .info {
        display: grid;
        gap: 6px;
      }
      .name {
        font-weight: 700;
      }
      .price {
        color: #7dd3fc;
      }
      .actions {
        margin-top: 6px;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
        gap: 8px;
        align-items: center;
        width: 100%;
      }
      .btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-height: 42px;
        min-width: 0;
        width: 100%;
        padding: 10px 14px;
        border-radius: 12px;
        border: 1px solid transparent;
        cursor: pointer;
        font-weight: 800;
        white-space: nowrap;
      }
      .btn.primary {
        background: linear-gradient(145deg, #0ea5e9, #2563eb);
        color: #04101c;
        border-color: rgba(14, 165, 233, 0.35);
        box-shadow: var(--glow);
      }
      .btn.ghost {
        background: transparent;
        color: #7dd3fc;
        border: 1px solid rgba(14, 165, 233, 0.3);
      }
      .empty {
        text-align: center;
        padding: 36px;
        border-radius: 12px;
        border: 1px dashed rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.03);
        color: var(--text);
      }
      .empty .emoji {
        font-size: 40px;
        color: #e91e63;
        margin-bottom: 12px;
      }
      @media (max-width: 520px) {
        .card {
          grid-template-columns: 1fr;
        }
        .thumb img {
          width: 100%;
          height: 160px;
        }
      }
    `,
  ],
})
export class WishlistPageComponent {
  private store = inject(Store);
  private toast = inject(ToastService);
  items$ = this.store.select(selectWishlistItems);

  remove(id: number) {
    this.store.dispatch(WishlistRemove({ productId: id }));
    this.toast.show('Removed from wishlist');
  }

  addToCart(p: any) {
    this.store.dispatch(CartAction.addItem({ product: p, quantity: 1 }));
    this.store.dispatch(WishlistRemove({ productId: p.id }));
    this.toast.show('Added to cart');
  }

  trackById(_i: number, it: any) {
    return it?.id;
  }
}
