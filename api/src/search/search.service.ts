import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PokemonDto } from '../pokemons/dto/pokemon.dto';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  async search(query: string, limit?: number): Promise<PokemonDto[]> {
    const take = limit || 20;
    const searchTerm = query.toLowerCase();

    const pokemons = await this.prisma.pokemon.findMany({
      where: {
        OR: [
          {
            name: {
              contains: searchTerm,
              mode: 'insensitive',
            },
          },
          {
            types: {
              some: {
                type: {
                  name: {
                    contains: searchTerm,
                    mode: 'insensitive',
                  },
                },
              },
            },
          },
        ],
      },
      take,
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
      orderBy: {
        id: 'asc',
      },
    });

    return pokemons.map((pokemon) => this.transformToPokemonDto(pokemon));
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
}