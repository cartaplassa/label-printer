import { ColorPicker } from '@label-printer/ui-kit/color-picker';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

const meta = {
    title: 'UI Kit/ColorPicker',
    component: ColorPicker.Preset,
    tags: ['autodocs'],
    args: {
        defaultValue: '#2563eb',
        withAlpha: false,
        disabled: false,
        triggerLabel: 'Pick color',
        colorInputLabel: 'Hex color with alpha',
        sampleColorLabel: 'Sample color from screen',
    },
} satisfies Meta<typeof ColorPicker.Preset>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithAlpha: Story = {
    args: {
        defaultValue: '#2563eb80',
        withAlpha: true,
    },
};

export const Controlled: Story = {
    render: (args) => {
        const [color, setColor] = useState(args.defaultValue ?? '#e11d48');
        return (
            <div className="flex flex-col gap-3">
                <ColorPicker.Preset
                    {...args}
                    value={color}
                    onValueChange={setColor}
                />
                <div className="text-sm text-muted-foreground">
                    Selected: <code>{color}</code>
                </div>
            </div>
        );
    },
};

export const Disabled: Story = {
    args: {
        disabled: true,
    },
};
