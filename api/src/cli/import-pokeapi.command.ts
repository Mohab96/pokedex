import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { CliService } from './cli.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const cliService = app.get(CliService);

  const identifier = process.argv[2];

  if (!identifier) {
    console.error('Please provide a Pokemon ID or name');
    console.log('Usage: npm run import:pokeapi <id-or-name>');
    process.exit(1);
  }

  try {
    await cliService.importFromPokeApi(identifier);
    console.log('Import completed successfully');
  } catch (error) {
    console.error('Import failed:', error.message);
    process.exit(1);
  }

  await app.close();
}

bootstrap();
