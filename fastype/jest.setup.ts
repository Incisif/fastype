// jest.setup.ts
import '@testing-library/jest-dom';
import { TextDecoder, TextEncoder } from 'node:util';

// react-router en a besoin, et jsdom ne les fournit pas.
Object.assign(globalThis, { TextDecoder, TextEncoder });
