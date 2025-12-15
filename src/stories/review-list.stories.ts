import type { Meta, StoryObj } from '@storybook/angular';
import { action } from './storybook-actions';
import { ReviewListStoryComponent } from './review-list-story.component';

const sample = [
  { id: 'r1', user: { username: 'alice' }, rating: 5, comment: 'Excellent' },
  { id: 'r2', user: { username: 'bob' }, rating: 4, comment: 'Very good' },
];

const meta: Meta<any> = {
  title: 'Product/ReviewList',
  component: ReviewListStoryComponent,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<any>;

export const Populated: Story = {
  args: { reviews: sample, addReview: action('addReview') },
};

export const Empty: Story = { args: { reviews: [], addReview: action('addReview') } };
