import type { Meta, StoryObj } from '@storybook/react';
import { CentralisLogo } from './CentralisLogo';

const meta: Meta<typeof CentralisLogo> = {
  title: 'Atoms/CentralisLogo',
  component: CentralisLogo,
  tags: ['autodocs']
};

export default meta;
type Story = StoryObj<typeof CentralisLogo>;

export const Default: Story = {};
