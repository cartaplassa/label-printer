import { Field } from '@label-printer/ui-kit/field';
import { Radio } from '@label-printer/ui-kit/radio';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
    title: 'UI Kit/Radio',
    component: Radio.Group,
    tags: ['autodocs'],
    args: {
        defaultValue: 'text',
        disabled: false,
    },
} satisfies Meta<typeof Radio.Group>;

export default meta;
type Story = StoryObj<typeof meta>;

const options = [
    { value: 'text', label: 'Text' },
    { value: 'barcode', label: 'Barcode' },
    { value: 'image', label: 'Image' },
];

export const Default: Story = {
    render: (args) => (
        <Radio.Group {...args} className="max-w-48">
            {options.map((option) => (
                <Field.Root key={option.value} orientation="horizontal">
                    <Radio.Item id={option.value} value={option.value} />
                    <Field.Content>
                        <Field.Label htmlFor={option.value}>
                            {option.label}
                        </Field.Label>
                    </Field.Content>
                </Field.Root>
            ))}
        </Radio.Group>
    ),
};

export const Disabled: Story = {
    render: () => (
        <Radio.Group defaultValue="text" disabled className="max-w-48">
            {options.map((option) => (
                <Field.Root key={option.value} orientation="horizontal">
                    <Radio.Item
                        id={`disabled-${option.value}`}
                        value={option.value}
                    />
                    <Field.Content>
                        <Field.Label htmlFor={`disabled-${option.value}`}>
                            {option.label}
                        </Field.Label>
                    </Field.Content>
                </Field.Root>
            ))}
        </Radio.Group>
    ),
};
