import { Button } from '@label-printer/ui-kit/button';
import { Column } from '@label-printer/ui-kit/column';
import { Input } from '@label-printer/ui-kit/input';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
    title: 'UI Kit/Column',
    component: Column,
    tags: ['autodocs'],
    args: {
        className: 'w-72',
    },
} satisfies Meta<typeof Column>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: (args) => (
        <Column {...args}>
            <Input placeholder="First field" aria-label="First field" />
            <Input placeholder="Second field" aria-label="Second field" />
            <Button>Save</Button>
        </Column>
    ),
};

export const CustomGap: Story = {
    render: () => (
        <Column className="w-72 gap-1 rounded-lg border p-3">
            <div className="text-sm font-medium">Tight spacing</div>
            <div className="text-sm text-muted-foreground">
                Pass className to override the default gap-4.
            </div>
        </Column>
    ),
};
