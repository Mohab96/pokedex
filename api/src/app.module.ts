import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { PokemonsModule } from './pokemons/pokemons.module';
import { TeamsModule } from './teams/teams.module';
import { SearchModule } from './search/search.module';
import { CliModule } from './cli/cli.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      cache: true,
    }),
    PrismaModule,
    PokemonsModule,
    TeamsModule,
    SearchModule,
    CliModule,
  ],
})
export class AppModule {}