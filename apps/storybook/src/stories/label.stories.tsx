import { Input } from '@label-printer/ui-kit/input';
import { Label } from '@label-printer/ui-kit/label';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
    title: 'UI Kit/Label',
    component: Label,
    tags: ['autodocs'],
    args: {
        children: 'Label text',
        htmlFor: 'storybook-label-input',
    },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: (args) => (
        <div className="flex flex-col gap-1.5">
            <Label {...args} />
            <Input id={args.htmlFor} placeholder="Associated input" />
        </div>
    ),
};

export const Disabled: Story = {
    render: () => (
        <div className="flex flex-col gap-1.5 opacity-50">
            <Label htmlFor="disabled-input">Disabled field</Label>
            <Input id="disabled-input" disabled placeholder="Unavailable" />
        </div>
    ),
};
