import { Input } from '@label-printer/ui-kit/input';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
    title: 'UI Kit/Input',
    component: Input,
    tags: ['autodocs'],
    args: {
        placeholder: 'Enter a value...',
        disabled: false,
    },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Types: Story = {
    render: () => (
        <div className="flex w-72 flex-col gap-3">
            <Input type="text" placeholder="Text" aria-label="Text" />
            <Input type="number" placeholder="0" aria-label="Number" />
            <Input type="date" aria-label="Date" />
            <Input type="file" aria-label="File" />
        </div>
    ),
};

export const States: Story = {
    render: () => (
        <div className="flex w-72 flex-col gap-3">
            <Input placeholder="Default" aria-label="Default" />
            <Input defaultValue="Filled value" aria-label="Filled" />
            <Input disabled defaultValue="Disabled" aria-label="Disabled" />
            <Input
                aria-invalid="true"
                defaultValue="Invalid value"
                aria-label="Invalid"
            />
        </div>
    ),
};
