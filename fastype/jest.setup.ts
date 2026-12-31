// jest.setup.ts
import '@testing-library/jest-dom';
import { TextDecoder, TextEncoder } from 'node:util';

// react-router en a besoin, et jsdom ne les fournit pas.
Object.assign(globalThis, { TextDecoder, TextEncoder });

// jsdom ne sait pas ouvrir une fenêtre <dialog>.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.open = true; };
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.open = false; };
