import { Button } from '@label-printer/ui-kit/button';
import { Input } from '@label-printer/ui-kit/input';
import { Row } from '@label-printer/ui-kit/row';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
    title: 'UI Kit/Row',
    component: Row,
    tags: ['autodocs'],
} satisfies Meta<typeof Row>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: (args) => (
        <Row {...args}>
            <Input placeholder="Value" aria-label="Value" className="w-32" />
            <Button variant="outline">Apply</Button>
        </Row>
    ),
};

export const Wrapping: Story = {
    render: () => (
        <Row className="w-72 flex-wrap gap-3">
            <Button variant="outline">One</Button>
            <Button variant="outline">Two</Button>
            <Button variant="outline">Three</Button>
            <Button variant="outline">Four</Button>
        </Row>
    ),
};
