<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import PokemonCard from '@/components/PokemonCard.vue';
import { pokemonApi, teamsApi } from '@/services/api';
import type { Pokemon, Team } from '@/types';

const route = useRoute();
const router = useRouter();

const team = ref<Team | null>(null);
const pokemons = ref<Pokemon[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

const teamColors = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
  'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  'linear-gradient(135deg, #ff6a00 0%, #ee0979 100%)',
  'linear-gradient(135deg, #f7971e 0%, #ffd200 100%)',
];

const backgroundColor = computed(() => {
  if (!team.value) return teamColors[0];
  return teamColors[team.value.id % teamColors.length];
});

const fetchTeamDetails = async () => {
  const id = parseInt(route.params.id as string);
  if (isNaN(id)) {
    error.value = 'Invalid Team ID';
    return;
  }

  loading.value = true;
  error.value = null;
  
  try {
    const teamResponse = await teamsApi.getById(id);
    team.value = teamResponse.data;

    if (team.value.pokemons.length > 0) {
      const allPokemons = await pokemonApi.getAll();
      pokemons.value = allPokemons.data.filter(pokemon => 
        team.value!.pokemons.includes(pokemon.id)
      );
    }
  } catch (e: any) {
    error.value = e.response?.data?.message || 'Failed to load team';
    console.error('Error fetching team:', e);
  } finally {
    loading.value = false;
  }
};

const goBack = () => {
  router.push('/');
};

const goToPokemonDetails = (pokemon: Pokemon) => {
  router.push(`/pokemon/${pokemon.id}`);
};

onMounted(() => {
  fetchTeamDetails();
});
</script>

<template>
  <div class="team-detail-container" :style="{ background: backgroundColor }">
    <div class="header">
      <button @click="goBack" class="back-button">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
        <span>Back</span>
      </button>
    </div>

    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <span>Loading Team...</span>
    </div>

    <div v-else-if="error" class="error">
      <span>{{ error }}</span>
      <button @click="fetchTeamDetails" class="retry-button">Retry</button>
    </div>

    <div v-else-if="team" class="content">
      <h1 class="team-name">{{ team.name }}</h1>

      <div v-if="pokemons.length === 0" class="empty">
        <p>This team has no Pokémon yet</p>
      </div>

      <div v-else class="pokemon-list">
        <PokemonCard
          v-for="pokemon in pokemons"
          :key="pokemon.id"
          :pokemon="pokemon"
          @click="goToPokemonDetails(pokemon)"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.team-detail-container {
  min-height: 100vh;
  padding: 1rem;
  padding-bottom: 2rem;
}

.header {
  margin-bottom: 1.5rem;
}

.back-button {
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

.back-button:hover {
  background: rgba(255, 255, 255, 0.3);
}

.back-button svg {
  width: 20px;
  height: 20px;
}

.team-name {
  font-size: 2.5rem;
  font-weight: 700;
  color: white;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
  text-align: left;
}

.pokemon-list {
  display: grid;
  gap: 1rem;
  max-width: 1400px;
}

.empty {
  background: rgba(255, 255, 255, 0.9);
  padding: 3rem 2rem;
  border-radius: 1rem;
  text-align: center;
  color: #6b7280;
  font-size: 1.125rem;
}

.loading,
.error {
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
  .team-name {
    font-size: 2rem;
  }
}
</style>