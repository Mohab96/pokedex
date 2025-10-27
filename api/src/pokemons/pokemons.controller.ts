import { Controller, Get, Param, Query, ParseIntPipe, NotFoundException } from '@nestjs/common';
import { PokemonsService } from './pokemons.service';

@Controller('api')
export class PokemonsController {
  constructor(private readonly pokemonsService: PokemonsService) {}

  /**
   * GET /api/v1/pokemons
   * Get all pokemons with optional sorting
   */
  @Get('v1/pokemons')
  async getAllPokemons(@Query('sort') sort?: string) {
    return this.pokemonsService.findAll(sort);
  }

  /**
   * GET /api/v1/pokemons/:id
   * Get a single pokemon by ID
   */
  @Get('v1/pokemons/:id')
  async getPokemonById(@Param('id', ParseIntPipe) id: number) {
    try {
      return await this.pokemonsService.findOne(id);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new NotFoundException(`Pokemon with ID ${id} not found`);
    }
  }

  /**
   * GET /api/v2/pokemons
   * Get paginated pokemons
   */
  @Get('v2/pokemons')
  async getAllPokemonsPaginated(
    @Query('sort') sort?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const limitNum = limit ? parseInt(limit, 10) : undefined;
    const offsetNum = offset ? parseInt(offset, 10) : 0;
    
    return this.pokemonsService.findAllPaginated(sort, limitNum, offsetNum);
  }
}