import { Button } from '@label-printer/ui-kit/button';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Download, Plus, Trash2 } from 'lucide-react';

const meta = {
    title: 'UI Kit/Button',
    component: Button,
    tags: ['autodocs'],
    args: {
        children: 'Button',
        variant: 'default',
        size: 'default',
        disabled: false,
    },
    argTypes: {
        variant: {
            control: 'select',
            options: [
                'default',
                'outline',
                'secondary',
                'ghost',
                'destructive',
                'link',
            ],
        },
        size: {
            control: 'select',
            options: [
                'default',
                'xs',
                'sm',
                'lg',
                'icon',
                'icon-xs',
                'icon-sm',
                'icon-lg',
            ],
        },
    },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
    render: () => (
        <div className="flex flex-wrap items-center gap-2">
            <Button variant="default">Default</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="link">Link</Button>
        </div>
    ),
};

export const Sizes: Story = {
    render: () => (
        <div className="flex flex-wrap items-center gap-2">
            <Button size="xs">Extra small</Button>
            <Button size="sm">Small</Button>
            <Button size="default">Default</Button>
            <Button size="lg">Large</Button>
            <Button size="icon" aria-label="Add">
                <Plus />
            </Button>
        </div>
    ),
};

export const WithIcons: Story = {
    render: () => (
        <div className="flex flex-wrap items-center gap-2">
            <Button>
                <Plus />
                Add label
            </Button>
            <Button variant="outline">
                <Download />
                Export
            </Button>
            <Button variant="destructive" size="icon" aria-label="Delete">
                <Trash2 />
            </Button>
        </div>
    ),
};

export const Disabled: Story = {
    render: () => (
        <div className="flex flex-wrap items-center gap-2">
            <Button disabled>Default</Button>
            <Button variant="outline" disabled>
                Outline
            </Button>
            <Button variant="destructive" disabled>
                Destructive
            </Button>
        </div>
    ),
};
