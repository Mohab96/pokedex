import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TeamDto } from './dto/team.dto';

@Injectable()
export class TeamsService {
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<TeamDto[]> {
    const teams = await this.prisma.team.findMany({
      include: {
        pokemons: {
          orderBy: {
            position: 'asc',
          },
          include: {
            pokemon: true,
          },
        },
      },
    });

    return teams.map((team) => this.transformToTeamDto(team));
  }

  async findOne(id: number): Promise<TeamDto> {
    const team = await this.prisma.team.findUnique({
      where: { id },
      include: {
        pokemons: {
          orderBy: {
            position: 'asc',
          },
          include: {
            pokemon: true,
          },
        },
      },
    });

    if (!team) {
      throw new NotFoundException(`Team with ID ${id} not found`);
    }

    return this.transformToTeamDto(team);
  }

  async create(name: string): Promise<TeamDto> {
    const team = await this.prisma.team.create({
      data: {
        name,
      },
      include: {
        pokemons: {
          include: {
            pokemon: true,
          },
        },
      },
    });

    return this.transformToTeamDto(team);
  }

  async setPokemons(teamId: number, pokemonIds: number[]): Promise<TeamDto> {
    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
    });

    if (!team) {
      throw new NotFoundException(`Team with ID ${teamId} not found`);
    }

    if (pokemonIds.length > 6) {
      throw new BadRequestException('A team can have a maximum of 6 Pokemon');
    }

    const pokemons = await this.prisma.pokemon.findMany({
      where: {
        id: {
          in: pokemonIds,
        },
      },
    });

    if (pokemons.length !== pokemonIds.length) {
      const foundIds = pokemons.map((p) => p.id);
      const missingIds = pokemonIds.filter((id) => !foundIds.includes(id));
      throw new NotFoundException(
        `Pokemon with IDs ${missingIds.join(', ')} not found`,
      );
    }

    const uniquePokemonIds = [...new Set(pokemonIds)];

    await this.prisma.$transaction(async (prisma) => {
      await prisma.teamPokemon.deleteMany({
        where: { teamId },
      });

      const teamPokemons = uniquePokemonIds.map((pokemonId, index) => ({
        teamId,
        pokemonId,
        position: index + 1,
      }));

      await prisma.teamPokemon.createMany({
        data: teamPokemons,
      });
    });

    return this.findOne(teamId);
  }

  async remove(id: number): Promise<void> {
    const team = await this.prisma.team.findUnique({
      where: { id },
    });

    if (!team) {
      throw new NotFoundException(`Team with ID ${id} not found`);
    }

    await this.prisma.team.delete({
      where: { id },
    });
  }

  private transformToTeamDto(team: any): TeamDto {
    return {
      id: team.id,
      name: team.name,
      pokemons: team.pokemons
        .sort((a: any, b: any) => a.position - b.position)
        .map((tp: any) => tp.pokemonId),
    };
  }
}