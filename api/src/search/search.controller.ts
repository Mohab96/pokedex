import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { SearchService } from './search.service';

@Controller('api/v1/search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  /**
   * GET /api/v1/search?query=pikachu&limit=10
   * Search for pokemon by name or type
   */
  @Get()
  async search(
    @Query('query') query: string,
    @Query('limit') limit?: string,
  ) {
    if (!query || query.trim().length === 0) {
      throw new BadRequestException('Query parameter is required');
    }

    const limitNum = limit ? parseInt(limit, 10) : undefined;

    if (limitNum !== undefined && (isNaN(limitNum) || limitNum < 1)) {
      throw new BadRequestException('Limit must be a positive number');
    }

    return this.searchService.search(query.trim(), limitNum);
  }
}