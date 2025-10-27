<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { pokemonApi } from '@/services/api';
import type { PokemonDetails } from '@/types';

const route = useRoute();
const router = useRouter();

const pokemon = ref<PokemonDetails | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);
const currentImageIndex = ref(0);
const isFavorite = ref(false);

const fetchPokemon = async () => {
  const id = parseInt(route.params.id as string);
  if (isNaN(id)) {
    error.value = 'Invalid Pokemon ID';
    return;
  }

  loading.value = true;
  error.value = null;
  try {
    const response = await pokemonApi.getById(id);
    pokemon.value = response.data;
  } catch (e: any) {
    error.value = e.response?.data?.message || 'Failed to load Pokemon';
    console.error('Error fetching pokemon:', e);
  } finally {
    loading.value = false;
  }
};

const goBack = () => {
  router.push('/');
};

const toggleFavorite = () => {
  isFavorite.value = !isFavorite.value;
};

const formatName = (name: string): string => {
  return name.charAt(0).toUpperCase() + name.slice(1).replace('-', ' ');
};

const formatId = (id: number): string => {
  return id.toString().padStart(3, '0');
};

const formatHeight = (height: number): string => {
  return `${(height / 10).toFixed(1)}m`;
};

const formatWeight = (weight: number): string => {
  return `${(weight / 10).toFixed(1)} kg`;
};

const availableImages = computed(() => {
  if (!pokemon.value) return [];
  
  const sprites = pokemon.value.sprites;
  return [
    sprites.front_default,
    sprites.back_default,
    sprites.front_shiny,
    sprites.back_shiny,
  ].filter(Boolean);
});

const currentImage = computed(() => {
  return availableImages.value[currentImageIndex.value] || '/placeholder-pokemon.png';
});

const nextImage = () => {
  if (currentImageIndex.value < availableImages.value.length - 1) {
    currentImageIndex.value++;
  } else {
    currentImageIndex.value = 0;
  }
};

const prevImage = () => {
  if (currentImageIndex.value > 0) {
    currentImageIndex.value--;
  } else {
    currentImageIndex.value = availableImages.value.length - 1;
  }
};

const getStatColor = (statName: string): string => {
  const colors: Record<string, string> = {
    hp: '#FF5959',
    attack: '#F5AC78',
    defense: '#FAE078',
    'special-attack': '#9DB7F5',
    'special-defense': '#A7DB8D',
    speed: '#FA92B2',
  };
  return colors[statName] || '#A8A878';
};

const getStatPercentage = (baseStat: number): number => {
  return (baseStat / 255) * 100;
};

const totalStats = computed(() => {
  if (!pokemon.value) return 0;
  return pokemon.value.stats.reduce((sum, stat) => sum + stat.base_stat, 0);
});

const primaryType = computed(() => {
  return pokemon.value?.types[0]?.type || 'normal';
});

const getBackgroundGradient = computed(() => {
  const typeColors: Record<string, string> = {
    normal: 'linear-gradient(135deg, #A8A878 0%, #C6C6A7 100%)',
    fire: 'linear-gradient(135deg, #F08030 0%, #F5AC78 100%)',
    water: 'linear-gradient(135deg, #6890F0 0%, #9DB7F5 100%)',
    electric: 'linear-gradient(135deg, #F8D030 0%, #FAE078 100%)',
    grass: 'linear-gradient(135deg, #78C850 0%, #A7DB8D 100%)',
    ice: 'linear-gradient(135deg, #98D8D8 0%, #BCE6E6 100%)',
    fighting: 'linear-gradient(135deg, #C03028 0%, #D67873 100%)',
    poison: 'linear-gradient(135deg, #A040A0 0%, #C183C1 100%)',
    ground: 'linear-gradient(135deg, #E0C068 0%, #EBD69D 100%)',
    flying: 'linear-gradient(135deg, #A890F0 0%, #C6B7F5 100%)',
    psychic: 'linear-gradient(135deg, #F85888 0%, #FA92B2 100%)',
    bug: 'linear-gradient(135deg, #A8B820 0%, #C6D16E 100%)',
    rock: 'linear-gradient(135deg, #B8A038 0%, #D1C17D 100%)',
    ghost: 'linear-gradient(135deg, #705898 0%, #A292BC 100%)',
    dragon: 'linear-gradient(135deg, #7038F8 0%, #A27DFA 100%)',
    dark: 'linear-gradient(135deg, #705848 0%, #A29288 100%)',
    steel: 'linear-gradient(135deg, #B8B8D0 0%, #D1D1E0 100%)',
    fairy: 'linear-gradient(135deg, #EE99AC 0%, #F4BDC9 100%)',
  };
  return typeColors[primaryType.value] || typeColors.normal;
});

onMounted(() => {
  fetchPokemon();
});
</script>

<template>
  <div class="detail-container" :style="{ background: getBackgroundGradient }">
    <!-- Header -->
    <div class="header">
      <button @click="goBack" class="back-button">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
        <span>Back</span>
      </button>
      <button @click="toggleFavorite" class="favorite-button">
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          :fill="isFavorite ? 'white' : 'none'" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      </button>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Loading Pokemon...</p>
    </div>

    <div v-else-if="error" class="error-state">
      <p>{{ error }}</p>
      <button @click="fetchPokemon" class="retry-button">Retry</button>
    </div>

    <div v-else-if="pokemon" class="content">
      <div class="name-section">
        <h1 class="pokemon-name">{{ formatName(pokemon.name) }}</h1>
        <div class="type-badges-top">
          <span 
            v-for="type in pokemon.types" 
            :key="type.slot"
            class="type-badge-small"
            :class="`type-${type.type}`"
          >
            {{ type.type.charAt(0).toUpperCase() }}
          </span>
        </div>
      </div>

      <div class="image-section">
        <button @click="prevImage" class="nav-arrow left" v-if="availableImages.length > 1">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        
        <div class="image-container">
          <img 
            :src="currentImage" 
            :alt="pokemon.name"
            class="pokemon-image"
          />
        </div>

        <button @click="nextImage" class="nav-arrow right" v-if="availableImages.length > 1">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div class="info-cards">
        <div class="card">
          <h2 class="card-title">ABOUT</h2>
          <p class="description">
            Vanaf de dag dat deze Pokémon wordt geboren, zit er een plantenzaadje op zijn rug. 
            Het zaad wordt langzaam groter.
          </p>
          
          <div class="info-grid">
            <div class="info-row">
              <span class="info-label">Type</span>
              <div class="info-value">
                <span 
                  v-for="type in pokemon.types" 
                  :key="type.slot"
                  class="type-badge"
                  :class="`type-${type.type}`"
                >
                  {{ formatName(type.type) }}
                </span>
              </div>
            </div>

            <div class="info-row">
              <span class="info-label">Nummer</span>
              <span class="info-value">{{ formatId(pokemon.id) }}</span>
            </div>

            <div class="info-row">
              <span class="info-label">Hoogte</span>
              <span class="info-value">{{ formatHeight(pokemon.height || 0) }}</span>
            </div>

            <div class="info-row">
              <span class="info-label">Gewicht</span>
              <span class="info-value">{{ formatWeight(pokemon.weight || 0) }}</span>
            </div>

            <div class="info-row">
              <span class="info-label">Categorie</span>
              <span class="info-value">Seed</span>
            </div>

            <div class="info-row">
              <span class="info-label">Geslacht</span>
              <span class="info-value">♂ ♀</span>
            </div>

            <div class="info-row">
              <span class="info-label">Vaardigheden</span>
              <div class="info-value abilities">
                <span 
                  v-for="ability in pokemon.abilities.slice(0, 2)" 
                  :key="ability.slot"
                  class="ability-badge"
                >
                  {{ formatName(ability.ability) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Stats Card -->
        <div class="card">
          <h2 class="card-title">STATISTIEKEN</h2>
          <div class="stats-list">
            <div v-for="stat in pokemon.stats" :key="stat.stat" class="stat-row">
              <span class="stat-label">{{ stat.stat === 'hp' ? 'HP' : formatName(stat.stat).replace('Special ', 'Sp. ') }}</span>
              <span class="stat-value">{{ stat.base_stat }}</span>
              <div class="stat-bar-container">
                <div 
                  class="stat-bar" 
                  :style="{ 
                    width: `${getStatPercentage(stat.base_stat)}%`,
                    background: getStatColor(stat.stat)
                  }"
                ></div>
              </div>
            </div>
            <div class="stat-row total">
              <span class="stat-label">Total</span>
              <span class="stat-value">{{ totalStats }}</span>
              <div class="stat-bar-container">
                <div 
                  class="stat-bar" 
                  :style="{ 
                    width: `${(totalStats / 1530) * 100}%`,
                    background: '#78C850'
                  }"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Moves Card -->
        <div class="card">
          <h2 class="card-title">MOVESET</h2>
          <div class="moves-grid">
            <div 
              v-for="(move, index) in pokemon.moves.slice(0, 4)" 
              :key="index"
              class="move-item"
            >
              <div class="move-types">
                <span 
                  v-for="type in pokemon.types.slice(0, 2)" 
                  :key="type.slot"
                  class="move-type-badge"
                  :class="`type-${type.type}`"
                >
                  {{ type.type.charAt(0).toUpperCase() }}
                </span>
              </div>
              <span class="move-name">{{ formatName(move.move) }}</span>
              <span 
                v-if="move.version_group_details[0]"
                class="move-level"
                :class="`level-${Math.min(Math.floor(move.version_group_details[0].level_learned_at / 20), 3)}`"
              >
                Level {{ move.version_group_details[0].level_learned_at || 1 }}
              </span>
            </div>
          </div>
        </div>

        <div class="card">
          <h2 class="card-title">EVOLUTIE</h2>
          <div class="evolution-chain">
            <div class="evolution-item">
                <img :src="pokemon.sprites.front_default ?? '/placeholder-pokemon.png'" :alt="pokemon.name" class="evolution-image" />
                <div class="evolution-info">
                  <span class="evolution-name">{{ formatName(pokemon.name) }}</span>
                  <span class="evolution-number">Nr. {{ formatId(pokemon.id) }}</span>
                </div>
                <div class="evolution-types">
                  <span 
                    v-for="type in pokemon.types" 
                    :key="type.slot"
                    class="type-badge"
                    :class="`type-${type.type}`"
                  >
                    {{ formatName(type.type) }}
                  </span>
                </div>
                <svg class="evolution-arrow" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.detail-container {
  min-height: 100vh;
  padding: 1rem;
  padding-bottom: 2rem;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.back-button,
.favorite-button {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 0.5rem;
  padding: 0.5rem 1rem;
  color: white;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: background 0.2s;
}

.back-button:hover,
.favorite-button:hover {
  background: rgba(255, 255, 255, 0.3);
}

.back-button svg,
.favorite-button svg {
  width: 20px;
  height: 20px;
}

.name-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.pokemon-name {
  font-size: 2.5rem;
  font-weight: 700;
  color: white;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.type-badges-top {
  display: flex;
  gap: 0.5rem;
}

.type-badge-small {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 1.125rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.image-section {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 2rem;
  min-height: 300px;
}

.image-container {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 1rem;
  padding: 2rem;
  backdrop-filter: blur(10px);
}

.pokemon-image {
  width: 250px;
  height: 250px;
  object-fit: contain;
  filter: drop-shadow(0 10px 20px rgba(0, 0, 0, 0.2));
}

.nav-arrow {
  position: absolute;
  background: rgba(255, 255, 255, 0.3);
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  color: white;
}

.nav-arrow:hover {
  background: rgba(255, 255, 255, 0.5);
  transform: scale(1.1);
}

.nav-arrow svg {
  width: 24px;
  height: 24px;
}

.nav-arrow.left {
  left: 10%;
}

.nav-arrow.right {
  right: 10%;
}

.info-cards {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 600px;
  margin: 0 auto;
}

.card {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.card-title {
  font-size: 0.875rem;
  font-weight: 700;
  color: #78C850;
  letter-spacing: 0.1em;
  margin-bottom: 1rem;
}

.description {
  font-size: 0.9375rem;
  line-height: 1.6;
  color: #374151;
  margin-bottom: 1.5rem;
}

.info-grid {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.info-row {
  display: grid;
  grid-template-columns: 120px 1fr;
  align-items: center;
  gap: 1rem;
}

.info-label {
  font-size: 0.875rem;
  color: #9CA3AF;
  font-weight: 500;
}

.info-value {
  font-size: 0.9375rem;
  color: #111827;
  font-weight: 500;
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.type-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 500;
  color: white;
}

.abilities {
  display: flex;
  gap: 0.5rem;
}

.ability-badge {
  background: #E5E7EB;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  color: #374151;
}

.stats-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.stat-row {
  display: grid;
  grid-template-columns: 100px 40px 1fr;
  align-items: center;
  gap: 0.75rem;
}

.stat-row.total {
  padding-top: 0.75rem;
  border-top: 1px solid #E5E7EB;
  margin-top: 0.5rem;
}

.stat-label {
  font-size: 0.875rem;
  color: #6B7280;
  font-weight: 500;
}

.stat-value {
  font-size: 0.9375rem;
  color: #111827;
  font-weight: 600;
  text-align: right;
}

.stat-bar-container {
  height: 8px;
  background: #E5E7EB;
  border-radius: 4px;
  overflow: hidden;
}

.stat-bar {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.moves-grid {
  display: grid;
  gap: 0.75rem;
}

.move-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  background: #F9FAFB;
  border-radius: 0.5rem;
}

.move-types {
  display: flex;
  gap: 0.25rem;
}

.move-type-badge {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 0.875rem;
}

.move-name {
  flex: 1;
  font-size: 0.9375rem;
  font-weight: 500;
  color: #111827;
}

.move-level {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
  color: white;
}

.level-0 {
  background: #A78BFA;
}

.level-1 {
  background: #60A5FA;
}

.level-2 {
  background: #34D399;
}

.level-3 {
  background: #FBBF24;
}

.evolution-chain {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.evolution-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: #F9FAFB;
  border-radius: 0.75rem;
}

.evolution-image {
  width: 60px;
  height: 60px;
  object-fit: contain;
}

.evolution-info {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.evolution-name {
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
}

.evolution-number {
  font-size: 0.875rem;
  color: #6B7280;
}

.evolution-types {
  display: flex;
  gap: 0.5rem;
}

.evolution-arrow {
  width: 20px;
  height: 20px;
  color: #9CA3AF;
}

.type-normal { background: linear-gradient(135deg, #a8a878 0%, #9c9c6f 100%); }
.type-fire { background: linear-gradient(135deg, #f08030 0%, #dd6610 100%); }
.type-water { background: linear-gradient(135deg, #6890f0 0%, #386ceb 100%); }
.type-electric { background: linear-gradient(135deg, #f8d030 0%, #f0c108 100%); color: #333; }
.type-grass { background: linear-gradient(135deg, #78c850 0%, #5ca935 100%); }
.type-ice { background: linear-gradient(135deg, #98d8d8 0%, #69c6c6 100%); }
.type-fighting { background: linear-gradient(135deg, #c03028 0%, #9d2721 100%); }
.type-poison { background: linear-gradient(135deg, #a040a0 0%, #803380 100%); }
.type-ground { background: linear-gradient(135deg, #e0c068 0%, #d4a82f 100%); }
.type-flying { background: linear-gradient(135deg, #a890f0 0%, #9180c4 100%); }
.type-psychic { background: linear-gradient(135deg, #f85888 0%, #f61c5d 100%); }
.type-bug { background: linear-gradient(135deg, #a8b820 0%, #8d9a1b 100%); }
.type-rock { background: linear-gradient(135deg, #b8a038 0%, #93802d 100%); }
.type-ghost { background: linear-gradient(135deg, #705898 0%, #554374 100%); }
.type-dragon { background: linear-gradient(135deg, #7038f8 0%, #4c08ef 100%); }
.type-dark { background: linear-gradient(135deg, #705848 0%, #513f34 100%); }
.type-steel { background: linear-gradient(135deg, #b8b8d0 0%, #9797ba 100%); }
.type-fairy { background: linear-gradient(135deg, #ee99ac 0%, #ec6b8f 100%); }

.loading-state,
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 4rem 2rem;
  color: white;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.retry-button {
  padding: 0.75rem 1.5rem;
  background: white;
  color: #111827;
  border: none;
  border-radius: 0.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: transform 0.2s;
}

.retry-button:hover {
  transform: scale(1.05);
}

@media (max-width: 768px) {
  .pokemon-name {
    font-size: 2rem;
  }

  .pokemon-image {
    width: 200px;
    height: 200px;
  }

  .nav-arrow.left {
    left: 5%;
  }

  .nav-arrow.right {
    right: 5%;
  }

  .info-row {
    grid-template-columns: 100px 1fr;
  }

  .stat-row {
    grid-template-columns: 80px 35px 1fr;
  }
}
</style>