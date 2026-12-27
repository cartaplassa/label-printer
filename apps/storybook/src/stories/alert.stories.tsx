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
    component: Alert.Root,
    tags: ['autodocs'],
    decorators: [
        (Story) => (
            <div className="w-96">
                <Story />
            </div>
        ),
    ],
} satisfies Meta<Alert.RootProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: StoryObj<Alert.RootProps & { description?: string }> = {
    args: {
        variant: 'info',
        title: 'Heads up!',
        description: 'Something happened',
    },
    argTypes: {
        variant: {
            control: 'select',
            options: variants,
        },
    },
    render: ({ title, description, ...rest }) => (
        <Alert.Root {...rest}>
            {title && <Alert.Title>{title}</Alert.Title>}
            {description && (
                <Alert.Description>{description}</Alert.Description>
            )}
        </Alert.Root>
    ),
};

export const Variants: Story = {
    render: () => (
        <div className="flex flex-col gap-3">
            {variants.map((variant) => (
                <Alert.Root key={variant} variant={variant}>
                    <Alert.Title>{variant}</Alert.Title>
                    <Alert.Description>
                        {`Example of the ${variant} alert variant.`}
                    </Alert.Description>
                </Alert.Root>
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
            <Alert.Title>{'Custom composition'}</Alert.Title>
            <Alert.Description>
                {
                    'Use Alert.Root, Alert.Title, Alert.Description and Alert.Action directly for custom layouts.'
                }
            </Alert.Description>
            <Alert.Action>
                <Button size="xs" variant="outline">
                    {'Retry'}
                </Button>
            </Alert.Action>
        </Alert.Root>
    ),
};

export const Collapse: Story = {
    decorators: [
        (Story) => (
            <div className="min-h-60">
                <Story />
            </div>
        ),
    ],
    render: () => {
        const [open, setOpen] = useState(false);
        return (
            <div className="flex flex-col gap-3">
                <Button variant="outline" onClick={() => setOpen((v) => !v)}>
                    {open ? 'Hide details' : 'Show details'}
                </Button>
                <Alert.Collapse open={open}>
                    <Alert.Root variant="info">
                        <Alert.Title>{'Expanded details'}</Alert.Title>
                        <Alert.Description>
                            {'Collapse animates its height when toggled.'}
                        </Alert.Description>
                    </Alert.Root>
                </Alert.Collapse>
            </div>
        );
    },
};
