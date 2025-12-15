import type { Meta, StoryObj } from '@storybook/angular';
import { action } from './storybook-actions';
import { PromoSummaryStoryComponent } from './promo-summary-story.component';

const meta: Meta<any> = {
  title: 'Checkout/PromoSummary',
  component: PromoSummaryStoryComponent,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: {
    subtotal: 75,
    discount: 7.5,
    shipping: 0,
    tax: 13.5,
    total: 81,
    onApply: action('onApply'),
  },
};

export const WithShipping: Story = {
  args: {
    subtotal: 30,
    discount: 0,
    shipping: 4.9,
    tax: 6,
    total: 40.9,
    onApply: action('onApply'),
  },
};
