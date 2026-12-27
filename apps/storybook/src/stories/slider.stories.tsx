import { Slider } from '@label-printer/ui-kit/slider';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
    title: 'UI Kit/Slider',
    component: Slider,
    tags: ['autodocs'],
    args: {
        defaultValue: 40,
        min: 0,
        max: 100,
        step: 1,
        disabled: false,
    },
    decorators: [
        (Story) => (
            <div className="w-72">
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Range: Story = {
    args: {
        defaultValue: [25, 75],
    },
};

export const WithStep: Story = {
    args: {
        defaultValue: 50,
        min: 0,
        max: 10,
        step: 2.5,
    },
};

export const Disabled: Story = {
    args: {
        defaultValue: 60,
        disabled: true,
    },
};
