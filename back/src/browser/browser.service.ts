import { Injectable, OnModuleDestroy } from '@nestjs/common';
import puppeteer from 'puppeteer';
import type { Browser, Page } from 'puppeteer';
import {
  SERVICE_URLS,
  VIEWPORT,
  KEY_MAP,
  USER_AGENT,
} from '../common/constants';
import type {
  MouseButton,
  MousePosition,
  BrowserStatus,
} from '../common/types';

@Injectable()
export class BrowserService implements OnModuleDestroy {
  private browser: Browser | null = null;
  private page: Page | null = null;
  private screenshotInterval: NodeJS.Timeout | null = null;
  private onChunk: ((chunk: Buffer) => void) | null = null;
  private lastMousePos: MousePosition = { x: 0, y: 0 };

  async onModuleDestroy(): Promise<void> {
    await this.stop();
  }

  async start(
    service: string,
    onChunk: (chunk: Buffer) => void,
    onStatus: (status: BrowserStatus) => void,
  ): Promise<void> {
    if (this.browser) {
      await this.stop();
    }

    const url = SERVICE_URLS[service];
    if (!url) {
      onStatus('error');
      throw new Error(`Unknown service: ${service}`);
    }

    onStatus('starting');
    this.onChunk = onChunk;

    try {
      // Launch in headless mode (no visible window)
      this.browser = await puppeteer.launch({
        executablePath:
          process.platform === 'win32'
            ? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
            : '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        headless: true,
        defaultViewport: VIEWPORT,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-web-security',
          '--disable-features=IsolateOrigins,site-per-process',
          '--autoplay-policy=no-user-gesture-required',
        ],
      });

      const pages = await this.browser.pages();
      this.page = pages[0] || (await this.browser.newPage());

      await this.page.setViewport(VIEWPORT);
      await this.page.setUserAgent(USER_AGENT);
      await this.page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

      // Start screenshot-based streaming at ~15 FPS
      this.screenshotInterval = setInterval(async () => {
        if (!this.page || !this.onChunk) return;
        try {
          const screenshot = await this.page.screenshot({
            type: 'jpeg',
            quality: 80,
          });
          this.onChunk(Buffer.from(screenshot));
        } catch (err) {
          console.error('Screenshot error:', err);
        }
      }, 66); // ~15 FPS

      onStatus('ready');
    } catch (error) {
      console.error('Browser start error:', error);
      onStatus('error');
      throw error;
    }
  }

  async stop(): Promise<void> {
    if (this.screenshotInterval) {
      clearInterval(this.screenshotInterval);
      this.screenshotInterval = null;
    }

    if (this.page) {
      await this.page.close().catch(() => {});
      this.page = null;
    }

    if (this.browser) {
      await this.browser.close().catch(() => {});
      this.browser = null;
    }

    this.onChunk = null;
  }

  async mouseMove(x: number, y: number): Promise<void> {
    if (!this.page) return;
    this.lastMousePos = { x, y };
    await this.page.mouse.move(x, y);
  }

  async mouseClick(
    x: number,
    y: number,
    button: MouseButton = 'left',
  ): Promise<void> {
    if (!this.page) return;
    this.lastMousePos = { x, y };
    await this.page.mouse.move(x, y);
    await this.delay(50);
    await this.page.mouse.click(x, y, { button, delay: 50 });
  }

  async mouseDown(button: MouseButton = 'left'): Promise<void> {
    if (!this.page) return;
    await this.page.mouse.down({ button });
  }

  async mouseUp(button: MouseButton = 'left'): Promise<void> {
    if (!this.page) return;
    await this.page.mouse.up({ button });
  }

  async keyPress(key: string): Promise<void> {
    if (!this.page) return;
    const mappedKey = this.mapKey(key);
    await this.page.keyboard.press(mappedKey as any, { delay: 50 });
  }

  async keyDown(key: string): Promise<void> {
    if (!this.page) return;
    const mappedKey = this.mapKey(key);
    await this.page.keyboard.down(mappedKey as any);
  }

  async keyUp(key: string): Promise<void> {
    if (!this.page) return;
    const mappedKey = this.mapKey(key);
    await this.page.keyboard.up(mappedKey as any);
  }

  async type(text: string): Promise<void> {
    if (!this.page) return;
    await this.page.keyboard.type(text, { delay: 50 });
  }

  async scroll(deltaX: number, deltaY: number): Promise<void> {
    if (!this.page) return;
    await this.page.mouse.wheel({ deltaX, deltaY });
  }

  getViewport() {
    return VIEWPORT;
  }

  private mapKey(key: string): string {
    return KEY_MAP[key] || key;
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
