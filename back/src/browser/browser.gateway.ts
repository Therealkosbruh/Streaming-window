import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { BrowserService } from './browser.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class BrowserGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  constructor(private readonly browserService: BrowserService) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
    client.emit('viewport', this.browserService.getViewport());
  }

  async handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    await this.browserService.stop();
    this.server.emit('status', { status: 'stopped' });
  }

  @SubscribeMessage('start')
  async handleStart(
    @MessageBody() data: { service: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      await this.browserService.start(
        data.service,
        (chunk: Buffer) => {
          client.emit('stream', chunk);
        },
        (status) => {
          client.emit('status', { status });
        },
      );
    } catch (error) {
      client.emit('error', { message: (error as Error).message });
    }
  }

  @SubscribeMessage('stop')
  async handleStop(@ConnectedSocket() client: Socket) {
    await this.browserService.stop();
    client.emit('status', { status: 'stopped' });
  }

  @SubscribeMessage('mouse:move')
  async handleMouseMove(@MessageBody() data: { x: number; y: number }) {
    await this.browserService.mouseMove(data.x, data.y);
  }

  @SubscribeMessage('mouse:click')
  async handleMouseClick(
    @MessageBody() data: { x: number; y: number; button?: 'left' | 'right' },
  ) {
    await this.browserService.mouseClick(data.x, data.y, data.button || 'left');
  }

  @SubscribeMessage('mouse:down')
  async handleMouseDown(@MessageBody() data: { button?: 'left' | 'right' }) {
    await this.browserService.mouseDown(data.button || 'left');
  }

  @SubscribeMessage('mouse:up')
  async handleMouseUp(@MessageBody() data: { button?: 'left' | 'right' }) {
    await this.browserService.mouseUp(data.button || 'left');
  }

  @SubscribeMessage('keyboard:press')
  async handleKeyPress(@MessageBody() data: { key: string }) {
    await this.browserService.keyPress(data.key);
  }

  @SubscribeMessage('keyboard:down')
  async handleKeyDown(@MessageBody() data: { key: string }) {
    await this.browserService.keyDown(data.key);
  }

  @SubscribeMessage('keyboard:up')
  async handleKeyUp(@MessageBody() data: { key: string }) {
    await this.browserService.keyUp(data.key);
  }

  @SubscribeMessage('keyboard:type')
  async handleType(@MessageBody() data: { text: string }) {
    await this.browserService.type(data.text);
  }

  @SubscribeMessage('scroll')
  async handleScroll(@MessageBody() data: { deltaX: number; deltaY: number }) {
    await this.browserService.scroll(data.deltaX, data.deltaY);
  }
}
