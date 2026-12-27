import { Textarea } from '@label-printer/ui-kit/textarea';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
    title: 'UI Kit/Textarea',
    component: Textarea,
    tags: ['autodocs'],
    args: {
        label: 'Label text',
        placeholder: 'Type something...',
        maxHeight: 160,
    },
    decorators: [
        (Story) => (
            <div className="w-80">
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithFloatingLabel: Story = {
    args: {
        label: 'Barcode content',
        placeholder: undefined,
        defaultValue: 'LB-0001',
    },
};

export const AutoGrowWithMaxHeight: Story = {
    args: {
        label: 'Multiline content',
        maxHeight: 120,
        defaultValue:
            'This textarea grows with its content until it reaches maxHeight, then becomes scrollable. Add several lines to see the autosize behavior in action.',
    },
};

export const Disabled: Story = {
    args: {
        label: 'Read-only note',
        disabled: true,
        defaultValue: 'This field cannot be edited.',
    },
};
