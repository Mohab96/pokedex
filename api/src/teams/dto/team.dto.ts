import { Type } from 'class-transformer';
import { IsString, IsNotEmpty, MinLength, MaxLength, IsArray, ArrayMinSize, ArrayMaxSize, IsInt, IsPositive } from 'class-validator';

export class CreateTeamDto {
  @IsString()
  @IsNotEmpty({ message: 'Team name is required' })
  @MinLength(1, { message: 'Team name must be at least 1 character' })
  @MaxLength(50, { message: 'Team name must not exceed 50 characters' })
  name: string;
}

export class SetTeamPokemonsDto {
  @IsArray({ message: 'Pokemons must be an array' })
  @ArrayMinSize(1, { message: 'At least one Pokemon is required' })
  @ArrayMaxSize(6, { message: 'A team can have a maximum of 6 Pokemon' })
  @IsInt({ each: true, message: 'Each Pokemon ID must be an integer' })
  @IsPositive({ each: true, message: 'Each Pokemon ID must be positive' })
  @Type(() => Number)
  pokemons: number[];
}

export class TeamDto {
  id: number;
  name: string;
  pokemons: number[];
}