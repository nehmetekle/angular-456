import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { selectIsAuthenticated } from '../../../state/auth/store/auth.selectors';
import { UserAction } from '../../../state/user/store/user.actions';
import {
  selectUser,
  selectUserLoading,
  selectUserError,
} from '../../../state/user/store/user.selectors';
import { AccountSidenavComponent } from '../account-sidenav/account-sidenav.component';

@Component({
  standalone: true,
  selector: 'app-account-profile',
  imports: [CommonModule, FormsModule, AccountSidenavComponent],
  templateUrl: './account-profile.component.html',
  styleUrls: ['./account-profile.component.css'],
})
export class AccountProfileComponent implements OnInit {
  private store = inject(Store);

  user$ = this.store.select(selectUser as any);
  loading$ = this.store.select(selectUserLoading as any);
  error$ = this.store.select(selectUserError as any);
  isAuthenticated$ = this.store.select(selectIsAuthenticated as any);

  // local edit model
  model: any = { preferences: { newsletter: false, defaultMinRating: 0 } };

  ngOnInit(): void {
    // load user only when authenticated
    this.isAuthenticated$.subscribe((ok) => {
      if (ok) this.store.dispatch(UserAction.loadUser());
    });
    this.user$.subscribe((u: any) => {
      if (!u) return;
      this.model = { ...u };
      if (!this.model.preferences) this.model.preferences = { newsletter: false };
    });
  }

  save() {
    const patch: any = {
      fullName: this.model.fullName,
      preferences: this.model.preferences,
    };
    this.store.dispatch(UserAction.updateUser({ patch }));
  }
}
