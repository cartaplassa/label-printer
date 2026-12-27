import { Select } from '@label-printer/ui-kit/select';
import type { Meta, StoryObj } from '@storybook/react-vite';

const paperFormats = [
    { value: 'a4', label: 'A4 · 210 × 297 mm' },
    { value: 'a5', label: 'A5 · 148 × 210 mm' },
    { value: 'letter', label: 'Letter · 216 × 279 mm' },
    { value: 'custom', label: 'Custom' },
];

const meta = {
    title: 'UI Kit/Select',
    component: Select.Root,
    tags: ['autodocs'],
    args: {
        items: paperFormats,
        defaultValue: 'a4',
        disabled: false,
    },
} satisfies Meta<typeof Select.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: (args) => (
        <Select.Root {...args}>
            <Select.Trigger className="min-w-56">
                <Select.Value placeholder="Choose paper format" />
            </Select.Trigger>
            <Select.Content>
                <Select.Group>
                    <Select.Label>Paper formats</Select.Label>
                    {paperFormats.map((item) => (
                        <Select.Item key={item.value} value={item.value}>
                            {item.label}
                        </Select.Item>
                    ))}
                </Select.Group>
            </Select.Content>
        </Select.Root>
    ),
};

export const SmallTrigger: Story = {
    render: () => (
        <Select.Root defaultValue="solid">
            <Select.Trigger size="sm">
                <Select.Value />
            </Select.Trigger>
            <Select.Content>
                <Select.Group>
                    <Select.Item value="solid">Solid</Select.Item>
                    <Select.Item value="dashed">Dashed</Select.Item>
                    <Select.Item value="dotted">Dotted</Select.Item>
                </Select.Group>
            </Select.Content>
        </Select.Root>
    ),
};

export const Disabled: Story = {
    args: {
        disabled: true,
    },
    render: (args) => (
        <Select.Root {...args}>
            <Select.Trigger className="min-w-56">
                <Select.Value />
            </Select.Trigger>
            <Select.Content>
                {paperFormats.map((item) => (
                    <Select.Item key={item.value} value={item.value}>
                        {item.label}
                    </Select.Item>
                ))}
            </Select.Content>
        </Select.Root>
    ),
};
