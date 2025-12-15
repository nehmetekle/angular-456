import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'sb-user-profile-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <form (ngSubmit)="submitForm()" class="profile-card">
      <label>
        Full name
        <input name="fullName" [(ngModel)]="user.fullName" />
      </label>
      <label>
        Email
        <input name="email" [(ngModel)]="user.email" />
      </label>
      <div class="actions">
        <button type="submit">Save</button>
      </div>
    </form>
  `,
  styles: [
    `
      .profile-card {
        border: 1px solid #eee;
        padding: 12px;
        border-radius: 8px;
        width: 320px;
      }
      label {
        display: block;
        margin-bottom: 8px;
      }
      input {
        width: 100%;
        padding: 6px;
      }
      .actions {
        margin-top: 8px;
      }
    `,
  ],
})
export class UserProfileFormStoryComponent {
  @Input() user: any = { fullName: 'John Doe', email: 'jdoe@example.com' };
  @Output() onSubmit = new EventEmitter<any>();

  submitForm() {
    this.onSubmit.emit(this.user);
  }
}
