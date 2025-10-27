import { Module } from '@nestjs/common';
import { CliService } from './cli.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [CliService],
  exports: [CliService],
})
export class CliModule {}