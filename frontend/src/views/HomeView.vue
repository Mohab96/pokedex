<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import PokemonCard from '@/components/PokemonCard.vue';
import TeamCard from '@/components/TeamCard.vue';
import SortFilterModal from '@/components/SortFilterModal.vue';
import TypeFilterModal from '@/components/TypeFilterModal.vue';
import { pokemonApi, teamsApi } from '@/services/api';
import type { Pokemon, Team, SortOption } from '@/types';

const router = useRouter();
const pokemons = ref<Pokemon[]>([]);
const teams = ref<Team[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);
const searchQuery = ref('');
const currentSort = ref<SortOption>('id-asc');
const selectedTypes = ref<string[]>([]);

const showSortModal = ref(false);
const showFilterModal = ref(false);

const fetchPokemons = async () => {
  loading.value = true;
  error.value = null;
  try {
    const response = await pokemonApi.getAll(currentSort.value);
    pokemons.value = response.data;
  } catch (e: any) {
    error.value = e.response?.data?.message || 'Failed to load Pokémon';
    console.error('Error fetching pokemons:', e);
  } finally {
    loading.value = false;
  }
};

const fetchTeams = async () => {
  try {
    const response = await teamsApi.getAll();
    teams.value = response.data;
  } catch (e: any) {
    console.error('Error fetching teams:', e);
  }
};

const searchPokemons = async () => {
  if (!searchQuery.value.trim()) {
    fetchPokemons();
    return;
  }

  loading.value = true;
  error.value = null;
  try {
    const response = await pokemonApi.search(searchQuery.value.trim());
    pokemons.value = response.data;
  } catch (e: any) {
    error.value = e.response?.data?.message || 'Failed to search Pokémon';
    console.error('Error searching pokemons:', e);
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  searchPokemons();
};

const clearSearch = () => {
  searchQuery.value = '';
  fetchPokemons();
};

const goToPokemonDetails = (pokemon: Pokemon) => {
  router.push(`/pokemon/${pokemon.id}`);
};

const goToTeamDetails = (team: Team) => {
  router.push(`/team/${team.id}`);
};

const openSortModal = () => {
  showSortModal.value = true;
};

const openFilterModal = () => {
  showFilterModal.value = true;
};

const applySort = (sort: SortOption) => {
  currentSort.value = sort;
  fetchPokemons();
};

const applyFilter = (types: string[]) => {
  selectedTypes.value = types;
};

const filteredPokemons = computed(() => {
  if (selectedTypes.value.length === 0) {
    return pokemons.value;
  }

  return pokemons.value.filter(pokemon => 
    pokemon.types.some(t => selectedTypes.value.includes(t.type.name))
  );
});

const hasActiveFilters = computed(() => {
  return selectedTypes.value.length > 0;
});

onMounted(() => {
  fetchPokemons();
  fetchTeams();
});
</script>

<template>
  <div class="home-container">
    <div class="header">
      <div class="title-row">
        <h1 class="title">Pokédex</h1>
        <div class="header-actions">
          <button @click="openFilterModal" class="icon-button" :class="{ active: hasActiveFilters }">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            <span v-if="hasActiveFilters" class="badge">{{ selectedTypes.length }}</span>
          </button>
          <button @click="openSortModal" class="icon-button">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
            </svg>
          </button>
        </div>
      </div>
      
      <div class="search-container">
        <div class="search-input-wrapper">
          <svg 
            class="search-icon" 
            xmlns="http://www.w3.org/2000/svg" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path 
              stroke-linecap="round" 
              stroke-linejoin="round" 
              stroke-width="2" 
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" 
            />
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search Pokemon"
            class="search-input"
            @keyup.enter="handleSearch"
          />
          <button 
            v-if="searchQuery"
            @click="clearSearch"
            class="clear-button"
            type="button"
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                stroke-linecap="round" 
                stroke-linejoin="round" 
                stroke-width="2" 
                d="M6 18L18 6M6 6l12 12" 
              />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <div v-if="teams.length > 0" class="team-cards">
      <TeamCard
        v-for="(team, index) in teams"
        :key="team.id"
        :team="team"
        :index="index"
        @click="goToTeamDetails(team)"
      />
    </div>

    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <span>Loading Pokémon...</span>
    </div>
    
    <div v-else-if="error" class="error">
      <span>{{ error }}</span>
      <button @click="fetchPokemons" class="retry-button">Retry</button>
    </div>
    
    <div v-else-if="filteredPokemons.length === 0" class="empty">
      <span>No Pokémon found</span>
      <button v-if="hasActiveFilters" @click="selectedTypes = []" class="retry-button">Clear Filters</button>
      <button v-else @click="fetchPokemons" class="retry-button">Load Pokémon</button>
    </div>
    
    <div v-else class="pokemon-list">
      <PokemonCard
        v-for="pokemon in filteredPokemons"
        :key="pokemon.id"
        :pokemon="pokemon"
        @click="goToPokemonDetails(pokemon)"
      />
    </div>

    <SortFilterModal
      :is-open="showSortModal"
      :current-sort="currentSort"
      @close="showSortModal = false"
      @apply="applySort"
    />

    <TypeFilterModal
      :is-open="showFilterModal"
      :selected-types="selectedTypes"
      @close="showFilterModal = false"
      @apply="applyFilter"
    />
  </div>
</template>

<style scoped>
.home-container {
  width: 100%;
  margin: 0;
  padding: 1.5rem;
  min-height: 100vh;
  background: #f9fafb;
}

/* Header */
.header {
  margin-bottom: 1.5rem;
}

.title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.title {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.icon-button {
  position: relative;
  width: 44px;
  height: 44px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.icon-button:hover {
  background: #f9fafb;
  border-color: #d1d5db;
}

.icon-button.active {
  background: #3b82f6;
  border-color: #3b82f6;
}

.icon-button svg {
  width: 20px;
  height: 20px;
  color: #374151;
}

.icon-button.active svg {
  color: white;
}

.badge {
  position: absolute;
  top: -6px;
  right: -6px;
  background: #ef4444;
  color: white;
  border-radius: 9999px;
  min-width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0 0.375rem;
}

/* Search Bar */
.search-container {
  margin-bottom: 1.5rem;
}

.search-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background: white;
  border-radius: 0.75rem;
  padding: 0.75rem 1rem;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
}

.search-icon {
  width: 20px;
  height: 20px;
  color: #9ca3af;
  margin-right: 0.75rem;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 1rem;
  color: #111827;
  background: transparent;
}

.search-input::placeholder {
  color: #9ca3af;
}

.clear-button {
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  background: #e5e7eb;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s;
}

.clear-button:hover {
  background: #d1d5db;
}

.clear-button svg {
  width: 14px;
  height: 14px;
  color: #6b7280;
}

.team-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.pokemon-list {
  display: grid;
  gap: 1rem;
}

.loading,
.error,
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 4rem 2rem;
  text-align: center;
  color: #6b7280;
  font-size: 1.125rem;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #e5e7eb;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.error {
  color: #dc2626;
}

.retry-button {
  padding: 0.75rem 1.5rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
  font-size: 1rem;
}

.retry-button:hover {
  background: #2563eb;
}

@media (max-width: 768px) {
  .home-container {
    padding: 1rem;
  }

  .title {
    font-size: 1.75rem;
  }

  .team-cards {
    grid-template-columns: 1fr;
  }

  .search-input-wrapper {
    padding: 0.625rem 0.875rem;
  }
}

@media (max-width: 480px) {
  .title {
    font-size: 1.5rem;
  }
}
</style>