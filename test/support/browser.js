import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const { window } = new JSDOM('<!doctype html><html lang="en"><body></body></html>', { url: 'https://example.com' });

window.matchMedia = () => ({ matches: false, addEventListener() {} });

for (const name of ['window', 'document', 'location', 'HTMLElement', 'Node', 'Event', 'CustomEvent', 'localStorage']) {
    globalThis[name] = name === 'window' ? window : window[name];
}

globalThis.dispatchEvent = window.dispatchEvent.bind(window);
Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true });

// Versions before 3.2 cannot be imported in Node, but all of them can be required.
export const CookieConsent = createRequire(import.meta.url)('vanilla-cookieconsent');
