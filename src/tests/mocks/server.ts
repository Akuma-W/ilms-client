import { setupServer } from 'msw/node';
import { authHandlers } from './handlers/auth.handlers';
import { classesHandlers } from './handlers/classes.handlers';

export const server = setupServer(...authHandlers, ...classesHandlers);
