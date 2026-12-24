import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { LocaleProvider } from '../LocaleProvider/LocaleProvider';
import { ru } from '../../locales/ru';
import { SocialButton } from './SocialButton';

const meta = { title: 'Actions/Social Button', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <LocaleProvider locale="ru-RU" messages={ru}>
        <SocialButton provider="microsoft" action="signUp" fullWidth />
        <SocialButton provider="microsoft" action="signUp" isPending />
        <div className="flex gap-8 [&>*]:min-w-0 [&>*]:flex-1 [&>*]:shrink">
          <SocialButton provider="google" />
          <SocialButton provider="apple" variant="solid" />
        </div>
      </LocaleProvider>
      <div className="flex flex-wrap gap-8">
        {(['apple', 'google', 'facebook', 'microsoft', 'github', 'x'] as const).map((p) => (
          <SocialButton key={p} provider={p} isIconOnly fullWidth />
        ))}
      </div>
    </Edge>
  ),
};
