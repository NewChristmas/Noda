import type { Meta, StoryObj } from '@storybook/react-vite';
import { Switch, type SwitchSize } from './Switch';

const meta = {
  title: 'Forms/Switch',
  component: Switch,
  args: { children: 'Label', description: 'Description', size: 'md', labelPlacement: 'end', thumbIcon: false },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    labelPlacement: { control: 'inline-radio', options: ['start', 'end'] },
  },
} satisfies Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllStates: Story = {
  render: () => (
    <div className="grid grid-cols-[repeat(4,auto)] items-start gap-24">
      {(['sm', 'md', 'lg'] as SwitchSize[]).flatMap((size) =>
        [{}, { defaultSelected: true }].flatMap((sel, i) =>
          [{}, { isDisabled: true }].map((state, j) => (
            <Switch key={`${size}${i}${j}`} size={size} {...sel} {...state}>Label</Switch>
          )),
        ),
      )}
      <Switch labelPlacement="start" defaultSelected>Label first</Switch>
    </div>
  ),
};

export const WithThumbIcon: Story = { args: { thumbIcon: true, defaultSelected: true } };
