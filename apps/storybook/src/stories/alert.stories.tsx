import { Alert } from '@label-printer/ui-kit/alert';
import { Button } from '@label-printer/ui-kit/button';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

const variants = [
    'default',
    'placeholder',
    'info',
    'warning',
    'success',
    'error',
] as const;

const meta = {
    title: 'UI Kit/Alert',
    component: Alert.Preset,
    tags: ['autodocs'],
    args: {
        variant: 'info',
        title: 'Heads up',
        description: 'This is an informational alert with a description.',
    },
    argTypes: {
        variant: {
            control: 'select',
            options: variants,
        },
    },
    decorators: [
        (Story) => (
            <div className="w-96">
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof Alert.Preset>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: (args) => <Alert.Preset {...args} />,
};

export const Variants: Story = {
    render: () => (
        <div className="flex flex-col gap-3">
            {variants.map((variant) => (
                <Alert.Preset
                    key={variant}
                    variant={variant}
                    title={variant}
                    description={`Example of the ${variant} alert variant.`}
                />
            ))}
        </div>
    ),
};

export const Dismissible: Story = {
    render: (args) => {
        const [visible, setVisible] = useState(true);
        return visible ? (
            <Alert.Preset
                {...args}
                onClose={() => setVisible(false)}
                title="Dismissible alert"
            />
        ) : (
            <Button variant="outline" onClick={() => setVisible(true)}>
                Show alert again
            </Button>
        );
    },
};

export const Composable: Story = {
    render: () => (
        <Alert.Root variant="warning">
            <Alert.Title>Custom composition</Alert.Title>
            <Alert.Description>
                Use Alert.Root, Alert.Title, Alert.Description and Alert.Action
                directly for custom layouts.
            </Alert.Description>
            <Alert.Action>
                <Button size="xs" variant="outline">
                    Retry
                </Button>
            </Alert.Action>
        </Alert.Root>
    ),
};

export const Collapse: Story = {
    render: () => {
        const [open, setOpen] = useState(false);
        return (
            <div className="flex flex-col gap-3">
                <Button variant="outline" onClick={() => setOpen((v) => !v)}>
                    {open ? 'Hide details' : 'Show details'}
                </Button>
                <Alert.Collapse open={open}>
                    <Alert.Preset
                        variant="info"
                        title="Expanded details"
                        description="Collapse animates its height when toggled."
                    />
                </Alert.Collapse>
            </div>
        );
    },
};
