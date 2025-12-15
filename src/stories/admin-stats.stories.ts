import type { Meta, StoryObj } from '@storybook/angular';
import { action } from './storybook-actions';
import { AdminStatsStoryComponent } from './admin-stats-story.component';

const meta: Meta<any> = {
  title: 'Admin/AdminStatsCard',
  component: AdminStatsStoryComponent,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: {
    totalOrders: 128,
    totalRevenue: 45230.5,
    topProducts: [
      { id: 'p1', name: 'Comfy Sneakers', sold: 320 },
      { id: 'p2', name: 'Slim Hoodie', sold: 210 },
      { id: 'p3', name: 'Noise Headphones', sold: 180 },
    ],
    onRefresh: action('onRefresh'),
  },
};

export const LowTraffic: Story = {
  args: {
    totalOrders: 2,
    totalRevenue: 120.0,
    topProducts: [{ id: 'p1', name: 'Sample Item', sold: 2 }],
    onRefresh: action('onRefresh'),
  },
};
