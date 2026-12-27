import { Separator } from '@label-printer/ui-kit/separator';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
    title: 'UI Kit/Separator',
    component: Separator,
    tags: ['autodocs'],
    args: {
        orientation: 'horizontal',
    },
    argTypes: {
        orientation: {
            control: 'inline-radio',
            options: ['horizontal', 'vertical'],
        },
    },
    decorators: [
        (Story, context) => (
            <div
                className={
                    context.args.orientation === 'vertical'
                        ? 'flex h-16 items-center'
                        : 'w-72'
                }
            >
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Horizontal: Story = {};

export const Vertical: Story = {
    args: {
        orientation: 'vertical',
    },
};

export const BetweenContent: Story = {
    render: () => (
        <div className="flex w-72 flex-col gap-3">
            <div className="text-sm font-medium">Label settings</div>
            <Separator />
            <div className="text-sm text-muted-foreground">
                Configure borders, text and barcode options.
            </div>
        </div>
    ),
};
