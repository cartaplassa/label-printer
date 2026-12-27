import { Field } from '@label-printer/ui-kit/field';
import { Input } from '@label-printer/ui-kit/input';
import { Radio } from '@label-printer/ui-kit/radio';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
    title: 'UI Kit/Field',
    component: Field.Root,
    tags: ['autodocs'],
    args: {
        orientation: 'vertical',
    },
    argTypes: {
        orientation: {
            control: 'inline-radio',
            options: ['vertical', 'horizontal', 'responsive'],
        },
    },
    decorators: [
        (Story) => (
            <div className="w-80">
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof Field.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: (args) => (
        <Field.Root {...args}>
            <Field.Label>Label width</Field.Label>
            <Field.Content>
                <Input type="number" defaultValue={50} />
                <Field.Description>Width in millimeters.</Field.Description>
            </Field.Content>
        </Field.Root>
    ),
};

export const WithValidationError: Story = {
    render: () => (
        <Field.Root data-invalid="true">
            <Field.Label>Label height</Field.Label>
            <Input type="number" defaultValue={0} aria-invalid="true" />
            <Field.Error>Height must be greater than zero.</Field.Error>
        </Field.Root>
    ),
};

export const HorizontalRadioField: Story = {
    render: () => (
        <Field.Set>
            <Field.Legend>Orientation</Field.Legend>
            <Field.Group>
                <Field.Root orientation="horizontal">
                    <Radio.Item id="portrait" value="portrait" />
                    <Field.Content>
                        <Field.Label htmlFor="portrait">Portrait</Field.Label>
                    </Field.Content>
                </Field.Root>
                <Field.Root orientation="horizontal">
                    <Radio.Item id="landscape" value="landscape" />
                    <Field.Content>
                        <Field.Label htmlFor="landscape">Landscape</Field.Label>
                    </Field.Content>
                </Field.Root>
            </Field.Group>
        </Field.Set>
    ),
};
