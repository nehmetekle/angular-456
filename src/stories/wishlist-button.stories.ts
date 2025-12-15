import type { Meta, StoryObj } from '@storybook/angular';
import { action } from './storybook-actions';
import { WishlistButtonStoryComponent } from './wishlist-button-story.component';

const meta: Meta<any> = {
  title: 'Wishlist/Button',
  component: WishlistButtonStoryComponent,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: { inWishlist: false, toggleWishlist: action('toggleWishlist') },
};

export const Filled: Story = {
  args: { inWishlist: true, toggleWishlist: action('toggleWishlist') },
};
