import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { UserAction } from '../../../state/user/store/user.actions';
import { selectIsAuthenticated } from '../../../state/auth/store/auth.selectors';
import { selectSelectedOrder } from '../../../state/user/store/user.selectors';

@Component({
  standalone: true,
  selector: 'app-order-detail',
  imports: [CommonModule],
  templateUrl: './order-detail.component.html',
  styleUrls: ['./order-detail.component.css'],
})
export class OrderDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private store = inject(Store);

  order$ = this.store.select(selectSelectedOrder as any);
  isAuthenticated$ = this.store.select(selectIsAuthenticated as any);

  ngOnInit(): void {
    const id = String(this.route.snapshot.paramMap.get('id') || '');
    if (!id) return;
    this.isAuthenticated$.subscribe((ok) => {
      if (ok) this.store.dispatch(UserAction.loadOrder({ id }));
    });
  }
}
