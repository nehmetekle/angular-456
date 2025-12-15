import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface TopProduct {
  id: string;
  name: string;
  sold: number;
}

@Component({
  selector: 'sb-admin-stats-story',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="width:560px;border:1px solid #e6e6e6;padding:16px;border-radius:6px">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <h3>Admin Stats</h3>
        <button (click)="refresh()">Refresh</button>
      </div>
      <div style="display:flex;gap:12px;margin-top:12px">
        <div style="flex:1;padding:12px;border:1px solid #ddd;border-radius:6px">
          <div style="font-size:12px;color:#666">Orders</div>
          <div style="font-weight:700;font-size:20px">{{ totalOrders }}</div>
        </div>
        <div style="flex:1;padding:12px;border:1px solid #ddd;border-radius:6px">
          <div style="font-size:12px;color:#666">Revenue</div>
          <div style="font-weight:700;font-size:20px">{{ totalRevenue | currency }}</div>
        </div>
        <div style="flex:1;padding:12px;border:1px solid #ddd;border-radius:6px">
          <div style="font-size:12px;color:#666">Top Product</div>
          <div style="font-weight:700;font-size:16px">{{ topProducts?.[0]?.name || '—' }}</div>
        </div>
      </div>
      <div style="margin-top:12px">
        <h4 style="margin:0 0 8px 0">Top Products</h4>
        <ul>
          <li *ngFor="let p of topProducts">{{ p.name }} — {{ p.sold }} sold</li>
        </ul>
      </div>
    </div>
  `,
})
export class AdminStatsStoryComponent {
  @Input() totalOrders = 0;
  @Input() totalRevenue = 0;
  @Input() topProducts: TopProduct[] = [];
  @Output() onRefresh = new EventEmitter<void>();

  refresh() {
    this.onRefresh.emit();
  }
}
