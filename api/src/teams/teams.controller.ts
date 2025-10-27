import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  ParseIntPipe,
  NotFoundException,
  BadRequestException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TeamsService } from './teams.service';
import { CreateTeamDto, SetTeamPokemonsDto } from './dto/team.dto';

@Controller('api/v1/teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  /**
   * GET /api/v1/teams
   * Get all teams
   */
  @Get()
  async getAllTeams() {
    return this.teamsService.findAll();
  }

  /**
   * POST /api/v1/teams
   * Create a new team
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createTeam(@Body() createTeamDto: CreateTeamDto) {
    if (!createTeamDto.name || createTeamDto.name.trim().length === 0) {
      throw new BadRequestException('Team name is required');
    }
    
    return this.teamsService.create(createTeamDto.name);
  }

  /**
   * GET /api/v1/teams/:id
   * Get a team by ID
   */
  @Get(':id')
  async getTeamById(@Param('id', ParseIntPipe) id: number) {
    try {
      return await this.teamsService.findOne(id);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new NotFoundException(`Team with ID ${id} not found`);
    }
  }

  /**
   * POST /api/v1/teams/:id
   * Set pokemons for a team
   */
  @Post(':id')
  async setTeamPokemons(
    @Param('id', ParseIntPipe) id: number,
    @Body() setTeamPokemonsDto: SetTeamPokemonsDto,
  ) {
    if (!setTeamPokemonsDto.pokemons || !Array.isArray(setTeamPokemonsDto.pokemons)) {
      throw new BadRequestException('Pokemons must be an array of Pokemon IDs');
    }

    if (setTeamPokemonsDto.pokemons.length > 6) {
      throw new BadRequestException('A team can have a maximum of 6 Pokemon');
    }

    if (setTeamPokemonsDto.pokemons.length === 0) {
      throw new BadRequestException('At least one Pokemon is required');
    }

    const allNumbers = setTeamPokemonsDto.pokemons.every(
      (id) => typeof id === 'number' && id > 0,
    );

    if (!allNumbers) {
      throw new BadRequestException('All Pokemon IDs must be positive numbers');
    }

    try {
      return await this.teamsService.setPokemons(id, setTeamPokemonsDto.pokemons);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Failed to set team pokemons');
    }
  }
}
