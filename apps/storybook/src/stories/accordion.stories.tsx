import { Accordion } from '@label-printer/ui-kit/accordion';
import { Input } from '@label-printer/ui-kit/input';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
    title: 'UI Kit/Accordion',
    component: Accordion.Root,
    tags: ['autodocs'],
    args: {
        defaultValue: ['general'],
        multiple: false,
        disabled: false,
    },
    decorators: [
        (Story) => (
            <div className="w-96">
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof Accordion.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: (args) => (
        <Accordion.Root {...args}>
            <Accordion.ItemPreset value="general" title="General">
                Basic settings for the label.
            </Accordion.ItemPreset>
            <Accordion.ItemPreset value="borders" title="Borders">
                Configure border width, style and color.
            </Accordion.ItemPreset>
            <Accordion.ItemPreset value="barcode" title="Barcode">
                Barcode type and value.
            </Accordion.ItemPreset>
        </Accordion.Root>
    ),
};

export const MultipleOpen: Story = {
    args: {
        defaultValue: ['general', 'borders'],
        multiple: true,
    },
    render: (args) => (
        <Accordion.Root {...args}>
            <Accordion.ItemPreset value="general" title="General">
                Basic settings for the label.
            </Accordion.ItemPreset>
            <Accordion.ItemPreset value="borders" title="Borders">
                Configure border width, style and color.
            </Accordion.ItemPreset>
            <Accordion.ItemPreset value="barcode" title="Barcode">
                Barcode type and value.
            </Accordion.ItemPreset>
        </Accordion.Root>
    ),
};

export const WithFormControls: Story = {
    render: (args) => (
        <Accordion.Root {...args}>
            <Accordion.ItemPreset value="content" title="Label content">
                <Input placeholder="Label title" aria-label="Label title" />
                <Input placeholder="Subtitle" aria-label="Subtitle" />
            </Accordion.ItemPreset>
        </Accordion.Root>
    ),
};

export const Disabled: Story = {
    args: {
        disabled: true,
    },
    render: (args) => (
        <Accordion.Root {...args}>
            <Accordion.ItemPreset value="locked" title="Locked section">
                This section cannot be expanded.
            </Accordion.ItemPreset>
        </Accordion.Root>
    ),
};
