import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'sb-promo-summary',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="summary">
      <h4>Order Summary</h4>
      <div style="display:flex;justify-content:space-between">
        <span>Subtotal</span><strong>{{ subtotal | currency }}</strong>
      </div>
      <div style="display:flex;justify-content:space-between">
        <span>Discount</span><strong>-{{ discount | currency }}</strong>
      </div>
      <div style="display:flex;justify-content:space-between">
        <span>Shipping</span><strong>{{ shipping | currency }}</strong>
      </div>
      <div style="display:flex;justify-content:space-between">
        <span>Tax</span><strong>{{ tax | currency }}</strong>
      </div>
      <hr />
      <div style="display:flex;justify-content:space-between">
        <strong>Total</strong><strong>{{ total | currency }}</strong>
      </div>
      <div class="actions" style="margin-top:12px;text-align:right">
        <input [(ngModel)]="code" placeholder="Coupon code" style="margin-right:8px" />
        <button (click)="apply()">Apply</button>
      </div>
    </div>
  `,
  styles: [
    `
      .summary {
        border: 1px solid #eee;
        padding: 12px;
        width: 320px;
      }
      .actions {
        margin-top: 8px;
      }
    `,
  ],
})
export class PromoSummaryStoryComponent {
  @Input() subtotal = 0;
  @Input() discount = 0;
  @Input() shipping = 0;
  @Input() tax = 0;
  @Input() total = 0;
  @Output() onApply = new EventEmitter<string>();

  code = '';

  apply() {
    this.onApply.emit(this.code.trim());
  }
}
