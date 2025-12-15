import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'sb-review-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="reviews">
      <h4>Reviews ({{ (reviews || []).length }})</h4>
      <ul>
        <li *ngFor="let r of reviews">
          <strong>{{ r.user?.username || r.user }}</strong> — {{ r.rating }}⭐ —
          {{ r.comment || r.text }}
        </li>
      </ul>
      <div class="add">
        <label>Rating <input type="number" min="1" max="5" [(ngModel)]="draft.rating" /></label>
        <label>Comment <input [(ngModel)]="draft.comment" /></label>
        <button (click)="submit()">Add review</button>
      </div>
    </div>
  `,
  styles: [
    `
      .reviews {
        border: 1px solid #eee;
        padding: 10px;
        border-radius: 6px;
        width: 420px;
      }
      ul {
        margin: 8px 0;
        padding-left: 18px;
      }
      .add label {
        display: block;
        margin-bottom: 6px;
      }
    `,
  ],
})
export class ReviewListStoryComponent {
  @Input() reviews: any[] = [];
  @Output() addReview = new EventEmitter<any>();

  draft: any = { rating: 5, comment: '' };

  submit() {
    const payload = { ...this.draft, user: 'storybook' };
    this.addReview.emit(payload);
    this.draft = { rating: 5, comment: '' };
  }
}
