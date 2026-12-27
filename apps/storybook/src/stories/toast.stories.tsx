import { Alert } from '@label-printer/ui-kit/alert';
import { Button } from '@label-printer/ui-kit/button';
import { Row } from '@label-printer/ui-kit/row';
import { toast } from '@label-printer/ui-kit/toast';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
    decorators: [
        (Story) => (
            <div className="min-h-60">
                <Story />
            </div>
        ),
    ],
    title: 'UI Kit/Toast',
    tags: ['autodocs'],
    parameters: {
        layout: 'centered',
    },
    globals: {
        viewport: { value: 'desktop', isRotated: false },
    },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Variants: Story = {
    render: () => (
        <Row className="flex-wrap">
            <Button onClick={() => toast.info('Info')}>Info</Button>
            <Button onClick={() => toast.success('Saved')}>Success</Button>
            <Button onClick={() => toast.warning('Check your input')}>
                Warning
            </Button>
            <Button onClick={() => toast.error('Export failed')}>Error</Button>
        </Row>
    ),
};

export const CustomContent: Story = {
    render: () => (
        <div className="px-20">
            <Button
                onClick={() =>
                    toast.success(
                        <>
                            <p>Your label presets were exported.</p>
                            <ul className="list-disc">
                                <li>Operation was successful</li>
                                <li>Nothing broke</li>
                                <li>No data was corrupted</li>
                            </ul>
                        </>,
                    )
                }
            >
                Show custom toast
            </Button>
        </div>
    ),
};
