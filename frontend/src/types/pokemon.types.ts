export interface Pokemon {
  id: number;
  name: string;
  sprites: {
    front_default: string | null;
  };
  types: PokemonType[];
}

export interface PokemonType {
  type: {
    name: string;
  };
  slot: number;
}

export interface PokemonTypeDetailed {
  type: string;
  slot: number;
}

export interface PokemonSprites {
  front_default: string | null;
  front_female: string | null;
  front_shiny: string | null;
  front_shiny_female: string | null;
  back_default: string | null;
  back_female: string | null;
  back_shiny: string | null;
  back_shiny_female: string | null;
}

export interface PokemonMove {
  move: string;
  version_group_details: PokemonMoveVersionDetail[];
}

export interface PokemonMoveVersionDetail {
  move_learn_method: string;
  version_group: string;
  level_learned_at: number;
}

export interface PokemonStat {
  stat: string;
  base_stat: number;
  effort: number;
}

export interface PokemonAbility {
  ability: string;
  is_hidden: boolean;
  slot: number;
}

export interface PokemonDetails {
  id: number;
  name: string;
  sprites: PokemonSprites;
  types: PokemonTypeDetailed[];
  height: number | null;
  weight: number | null;
  moves: PokemonMove[];
  order: number | null;
  species: string | null;
  stats: PokemonStat[];
  abilities: PokemonAbility[];
  form: string | null;
}

export enum PokemonTypeName {
  Normal = 'normal',
  Fire = 'fire',
  Water = 'water',
  Electric = 'electric',
  Grass = 'grass',
  Ice = 'ice',
  Fighting = 'fighting',
  Poison = 'poison',
  Ground = 'ground',
  Flying = 'flying',
  Psychic = 'psychic',
  Bug = 'bug',
  Rock = 'rock',
  Ghost = 'ghost',
  Dragon = 'dragon',
  Dark = 'dark',
  Steel = 'steel',
  Fairy = 'fairy',
}

export enum StatName {
  HP = 'hp',
  Attack = 'attack',
  Defense = 'defense',
  SpecialAttack = 'special-attack',
  SpecialDefense = 'special-defense',
  Speed = 'speed',
}
