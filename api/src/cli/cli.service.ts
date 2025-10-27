import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';

@Injectable()
export class CliService {
  private readonly logger = new Logger(CliService.name);

  constructor(private prisma: PrismaService) {}

  async importFromJson(filePath: string): Promise<void> {
    this.logger.log(`Starting import from ${filePath}`);

    const fullPath = path.resolve(filePath);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`File not found: ${fullPath}`);
    }

    const fileContent = fs.readFileSync(fullPath, 'utf-8');
    const pokemonsData = JSON.parse(fileContent);

    this.logger.log(`Found ${pokemonsData.length} pokemons to import`);

    let imported = 0;
    let failed = 0;

    for (const pokemonData of pokemonsData) {
      try {
        await this.importPokemon(pokemonData);
        imported++;
        
        if (imported % 10 === 0) {
          this.logger.log(`Imported ${imported}/${pokemonsData.length} pokemons`);
        }
      } catch (error) {
        failed++;
        this.logger.error(
          `Failed to import pokemon ${pokemonData.name}: ${error.message}`,
        );
      }
    }

    this.logger.log(
      `Import completed: ${imported} successful, ${failed} failed`,
    );
  }

  async importFromPokeApi(identifier: string | number): Promise<void> {
    this.logger.log(`Fetching pokemon from PokeAPI: ${identifier}`);

    try {
      const response = await axios.get(
        `https://pokeapi.co/api/v2/pokemon/${identifier}`,
      );
      const pokemonData = response.data;

      await this.importPokemon(pokemonData);
      this.logger.log(`Successfully imported ${pokemonData.name}`);
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error(`Pokemon not found: ${identifier}`);
      }
      throw error;
    }
  }

  private async importPokemon(pokemonData: any): Promise<void> {
    await this.prisma.$transaction(async (prisma) => {
      const pokemon = await prisma.pokemon.upsert({
        where: { id: pokemonData.id },
        update: {
          name: pokemonData.name,
          height: pokemonData.height,
          weight: pokemonData.weight,
          order: pokemonData.order,
          species: pokemonData.species?.name || pokemonData.species?.url,
          spriteFrontDefault: pokemonData.sprites?.front_default,
          spriteFrontFemale: pokemonData.sprites?.front_female,
          spriteFrontShiny: pokemonData.sprites?.front_shiny,
          spriteFrontShinyFemale: pokemonData.sprites?.front_shiny_female,
          spriteBackDefault: pokemonData.sprites?.back_default,
          spriteBackFemale: pokemonData.sprites?.back_female,
          spriteBackShiny: pokemonData.sprites?.back_shiny,
          spriteBackShinyFemale: pokemonData.sprites?.back_shiny_female,
          form: pokemonData.forms?.[0]?.name,
        },
        create: {
          id: pokemonData.id,
          name: pokemonData.name,
          height: pokemonData.height,
          weight: pokemonData.weight,
          order: pokemonData.order,
          species: pokemonData.species?.name || pokemonData.species?.url,
          spriteFrontDefault: pokemonData.sprites?.front_default,
          spriteFrontFemale: pokemonData.sprites?.front_female,
          spriteFrontShiny: pokemonData.sprites?.front_shiny,
          spriteFrontShinyFemale: pokemonData.sprites?.front_shiny_female,
          spriteBackDefault: pokemonData.sprites?.back_default,
          spriteBackFemale: pokemonData.sprites?.back_female,
          spriteBackShiny: pokemonData.sprites?.back_shiny,
          spriteBackShinyFemale: pokemonData.sprites?.back_shiny_female,
          form: pokemonData.forms?.[0]?.name,
        },
      });

      await Promise.all([
        prisma.pokemonType.deleteMany({ where: { pokemonId: pokemon.id } }),
        prisma.pokemonAbility.deleteMany({ where: { pokemonId: pokemon.id } }),
        prisma.pokemonStat.deleteMany({ where: { pokemonId: pokemon.id } }),
        prisma.pokemonMove.deleteMany({ where: { pokemonId: pokemon.id } }),
      ]);

      if (pokemonData.types && pokemonData.types.length > 0) {
        for (const typeData of pokemonData.types) {
          const typeName = typeData.type?.name || typeData.type;
          
          const type = await prisma.type.upsert({
            where: { name: typeName },
            update: {},
            create: { name: typeName },
          });

          await prisma.pokemonType.create({
            data: {
              pokemonId: pokemon.id,
              typeId: type.id,
              slot: typeData.slot,
            },
          });
        }
      }

      if (pokemonData.abilities && pokemonData.abilities.length > 0) {
        for (const abilityData of pokemonData.abilities) {
          const abilityName = abilityData.ability?.name || abilityData.ability;
          
          const ability = await prisma.ability.upsert({
            where: { name: abilityName },
            update: {},
            create: { name: abilityName },
          });

          await prisma.pokemonAbility.create({
            data: {
              pokemonId: pokemon.id,
              abilityId: ability.id,
              isHidden: abilityData.is_hidden || false,
              slot: abilityData.slot,
            },
          });
        }
      }

      if (pokemonData.stats && pokemonData.stats.length > 0) {
        for (const statData of pokemonData.stats) {
          const statName = statData.stat?.name || statData.stat;
          
          const stat = await prisma.stat.upsert({
            where: { name: statName },
            update: {},
            create: { name: statName },
          });

          await prisma.pokemonStat.create({
            data: {
              pokemonId: pokemon.id,
              statId: stat.id,
              baseStat: statData.base_stat,
              effort: statData.effort || 0,
            },
          });
        }
      }

      if (pokemonData.moves && pokemonData.moves.length > 0) {
        const movesToImport = pokemonData.moves.slice(0, 50);
        
        for (const moveData of movesToImport) {
          const moveName = moveData.move?.name || moveData.move;
          
          const move = await prisma.move.upsert({
            where: { name: moveName },
            update: {},
            create: { name: moveName },
          });

          if (moveData.version_group_details && moveData.version_group_details.length > 0) {
            for (const vgDetail of moveData.version_group_details) {
              await prisma.pokemonMove.create({
                data: {
                  pokemonId: pokemon.id,
                  moveId: move.id,
                  levelLearnedAt: vgDetail.level_learned_at || 0,
                  moveLearnMethod: vgDetail.move_learn_method?.name || vgDetail.move_learn_method,
                  versionGroup: vgDetail.version_group?.name || vgDetail.version_group,
                },
              });
            }
          } else {
            await prisma.pokemonMove.create({
              data: {
                pokemonId: pokemon.id,
                moveId: move.id,
                levelLearnedAt: 0,
              },
            });
          }
        }
      }
    });
  }
}