import type {
  Browser as PuppeteerBrowser,
  Page as PuppeteerPage,
} from 'puppeteer';

export type Browser = PuppeteerBrowser;
export type Page = PuppeteerPage;

export type MouseButton = 'left' | 'right';

export type BrowserStatus = 'starting' | 'ready' | 'stopped' | 'error';

export interface Viewport {
  width: number;
  height: number;
}

export interface MousePosition {
  x: number;
  y: number;
}

export interface StreamCallbacks {
  onChunk: (chunk: Buffer) => void;
  onStatus: (status: BrowserStatus) => void;
}
