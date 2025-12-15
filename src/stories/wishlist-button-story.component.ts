import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'sb-wishlist-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button class="wish-btn" [class.filled]="inWishlist" (click)="toggle()">
      <span aria-hidden>❤</span>
    </button>
  `,
  styles: [
    `
      .wish-btn {
        border: none;
        background: transparent;
        font-size: 1.4rem;
      }
      .wish-btn.filled {
        color: #e91e63;
      }
    `,
  ],
})
export class WishlistButtonStoryComponent {
  @Input() inWishlist = false;
  @Output() toggleWishlist = new EventEmitter<boolean>();

  toggle() {
    this.inWishlist = !this.inWishlist;
    this.toggleWishlist.emit(this.inWishlist);
  }
}
