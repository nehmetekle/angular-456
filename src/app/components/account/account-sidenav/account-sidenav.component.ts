import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectUser, selectUserLoading } from '../../../state/user/store/user.selectors';
import { selectIsAuthenticated } from '../../../state/auth/store/auth.selectors';

@Component({
  standalone: true,
  selector: 'app-account-sidenav',
  imports: [CommonModule, RouterModule],
  templateUrl: './account-sidenav.component.html',
  styleUrls: ['./account-sidenav.component.css'],
})
export class AccountSidenavComponent {
  private store = inject(Store);

  user$ = this.store.select(selectUser as any);
  loading$ = this.store.select(selectUserLoading as any);
  isAuthenticated$ = this.store.select(selectIsAuthenticated as any);
}
