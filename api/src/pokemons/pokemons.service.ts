import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PokemonDto } from './dto/pokemon.dto';
import { PokemonDetailsDto } from './dto/pokemon.dto';
import { Prisma } from '../../node_modules/generated';

@Injectable()
export class PokemonsService {
  constructor(private prisma: PrismaService) {}

  async findAll(sort?: string): Promise<PokemonDto[]> {
    const orderBy = this.getSortOptions(sort);

    const pokemons = await this.prisma.pokemon.findMany({
      orderBy,
      include: {
        types: {
          include: {
            type: true,
          },
          orderBy: {
            slot: 'asc',
          },
        },
      },
    });

    return pokemons.map((pokemon) => this.transformToPokemonDto(pokemon));
  }

  async findAllPaginated(
    sort?: string,
    limit = 20,
    offset = 0,
  ): Promise<{
    data: PokemonDto[];
    metadata: {
      next: string | null;
      previous: string | null;
      total: number;
      pages: number;
      page: number;
    };
  }> {
    const orderBy = this.getSortOptions(sort);

    const [pokemons, total] = await Promise.all([
      this.prisma.pokemon.findMany({
        orderBy,
        take: limit,
        skip: offset,
        include: {
          types: {
            include: {
              type: true,
            },
            orderBy: {
              slot: 'asc',
            },
          },
        },
      }),
      this.prisma.pokemon.count(),
    ]);

    const pages = Math.ceil(total / limit);
    const page = Math.floor(offset / limit) + 1;

    const baseUrl = 'http://localhost:3000/api/v2/pokemons';
    const buildUrl = (newOffset: number) => {
      const params = new URLSearchParams();
      params.set('limit', limit.toString());
      params.set('offset', newOffset.toString());
      if (sort) params.set('sort', sort);
      return `${baseUrl}?${params.toString()}`;
    };

    return {
      data: pokemons.map((pokemon) => this.transformToPokemonDto(pokemon)),
      metadata: {
        next: offset + limit < total ? buildUrl(offset + limit) : null,
        previous: offset > 0 ? buildUrl(Math.max(0, offset - limit)) : null,
        total,
        pages,
        page,
      },
    };
  }

  async findOne(id: number): Promise<PokemonDetailsDto> {
    const pokemon = await this.prisma.pokemon.findUnique({
      where: { id },
      include: {
        types: {
          include: {
            type: true,
          },
          orderBy: {
            slot: 'asc',
          },
        },
        abilities: {
          include: {
            ability: true,
          },
          orderBy: {
            slot: 'asc',
          },
        },
        stats: {
          include: {
            stat: true,
          },
        },
        moves: {
          include: {
            move: true,
          },
        },
      },
    });

    if (!pokemon) {
      throw new NotFoundException(`Pokemon with ID ${id} not found`);
    }

    return this.transformToPokemonDetailsDto(pokemon);
  }

  async findByName(name: string): Promise<PokemonDetailsDto> {
    const pokemon = await this.prisma.pokemon.findUnique({
      where: { name: name.toLowerCase() },
      include: {
        types: {
          include: {
            type: true,
          },
          orderBy: {
            slot: 'asc',
          },
        },
        abilities: {
          include: {
            ability: true,
          },
          orderBy: {
            slot: 'asc',
          },
        },
        stats: {
          include: {
            stat: true,
          },
        },
        moves: {
          include: {
            move: true,
          },
        },
      },
    });

    if (!pokemon) {
      throw new NotFoundException(`Pokemon with name ${name} not found`);
    }

    return this.transformToPokemonDetailsDto(pokemon);
  }

  private transformToPokemonDto(pokemon: any): PokemonDto {
    return {
      id: pokemon.id,
      name: pokemon.name,
      sprites: {
        front_default: pokemon.spriteFrontDefault,
      },
      types: pokemon.types.map((pt: any) => ({
        type: {
          name: pt.type.name,
        },
        slot: pt.slot,
      })),
    };
  }

  private transformToPokemonDetailsDto(pokemon: any): PokemonDetailsDto {
    return {
      id: pokemon.id,
      name: pokemon.name,
      sprites: {
        front_default: pokemon.spriteFrontDefault,
        front_female: pokemon.spriteFrontFemale,
        front_shiny: pokemon.spriteFrontShiny,
        front_shiny_female: pokemon.spriteFrontShinyFemale,
        back_default: pokemon.spriteBackDefault,
        back_female: pokemon.spriteBackFemale,
        back_shiny: pokemon.spriteBackShiny,
        back_shiny_female: pokemon.spriteBackShinyFemale,
      },
      types: pokemon.types.map((pt: any) => ({
        type: pt.type.name,
        slot: pt.slot,
      })),
      height: pokemon.height,
      weight: pokemon.weight,
      moves: this.groupMovesByName(pokemon.moves),
      order: pokemon.order,
      species: pokemon.species,
      stats: pokemon.stats.map((ps: any) => ({
        stat: ps.stat.name,
        base_stat: ps.baseStat,
        effort: ps.effort,
      })),
      abilities: pokemon.abilities.map((pa: any) => ({
        ability: pa.ability.name,
        is_hidden: pa.isHidden,
        slot: pa.slot,
      })),
      form: pokemon.form,
    };
  }

  private groupMovesByName(moves: any[]) {
    const moveMap = new Map<string, any>();

    moves.forEach((pm) => {
      const moveName = pm.move.name;
      
      if (!moveMap.has(moveName)) {
        moveMap.set(moveName, {
          move: moveName,
          version_group_details: [],
        });
      }

      moveMap.get(moveName).version_group_details.push({
        move_learn_method: pm.moveLearnMethod || 'unknown',
        version_group: pm.versionGroup || 'unknown',
        level_learned_at: pm.levelLearnedAt,
      });
    });

    return Array.from(moveMap.values());
  }

  private getSortOptions(sort?: string): Prisma.PokemonOrderByWithRelationInput {
    switch (sort) {
      case 'name-asc':
        return { name: 'asc' };
      case 'name-desc':
        return { name: 'desc' };
      case 'id-asc':
        return { id: 'asc' };
      case 'id-desc':
        return { id: 'desc' };
      default:
        return { id: 'asc' };
    }
  }
}