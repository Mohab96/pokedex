import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { CliService } from './cli.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const cliService = app.get(CliService);

  const filePath = process.argv[2] || './pokemons.json';

  try {
    await cliService.importFromJson(filePath);
    console.log('Import completed successfully');
  } catch (error) {
    console.error('Import failed:', error.message);
    process.exit(1);
  }

  await app.close();
}

bootstrap();
