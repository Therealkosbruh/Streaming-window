import { Module } from '@nestjs/common';
import { BrowserGateway } from './browser.gateway';
import { BrowserService } from './browser.service';

@Module({
  providers: [BrowserGateway, BrowserService],
  exports: [BrowserService],
})
export class BrowserModule {}
