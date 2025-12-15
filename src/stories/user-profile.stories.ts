import type { Meta, StoryObj } from '@storybook/angular';
import { action } from './storybook-actions';
import { UserProfileFormStoryComponent } from './user-profile-story.component';

const meta: Meta<any> = {
  title: 'Forms/UserProfileForm',
  component: UserProfileFormStoryComponent,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<any>;

export const Default: Story = {
  args: {
    user: { fullName: 'Jane Doe', email: 'jane@example.com' },
    onSubmit: action('onSubmit'),
  },
};

export const Empty: Story = {
  args: { user: { fullName: '', email: '' }, onSubmit: action('onSubmit') },
};
