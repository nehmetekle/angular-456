import { Component, inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { loadAdminStats } from '../../../state/admin/store/admin.actions';
import {
  selectAdminStats,
  selectAdminLoading,
  selectAdminError,
} from '../../../state/admin/store/admin.selectors';
import { Observable } from 'rxjs';

@Component({
  standalone: true,
  selector: 'app-admin-dashboard',
  imports: [CommonModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardComponent implements OnInit {
  private store = inject(Store);

  stats$: Observable<any> = this.store.select(selectAdminStats);
  loading$: Observable<boolean> = this.store.select(selectAdminLoading);
  error$: Observable<any> = this.store.select(selectAdminError);

  ngOnInit(): void {
    this.store.dispatch(loadAdminStats());
  }

  trackByOrder(_i: number, o: any) {
    return o?.id;
  }
}
