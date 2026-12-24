import { setProjectAnnotations } from '@storybook/react-vite';
import { beforeAll } from 'vitest';
import preview from './preview';

// The stories get the same styles, providers and theme as in Storybook.
const project = setProjectAnnotations([preview]);
beforeAll(project.beforeAll);
