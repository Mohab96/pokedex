<script setup lang="ts">
import { computed } from 'vue';
import type { Pokemon } from '@/types';

interface Props {
  pokemon: Pokemon;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  click: [];
}>();

const formatName = (name: string): string => {
  return name.charAt(0).toUpperCase() + name.slice(1).replace('-', ' ');
};

const formatId = (id: number): string => {
  return id.toString().padStart(3, '0');
};

const pokemonImage = computed(() => {
  return props.pokemon.sprites.front_default || '/placeholder-pokemon.png';
});

const handleClick = () => {
  emit('click');
};
</script>

<template>
  <div class="pokemon-card" @click="handleClick">
    <img 
      :src="pokemonImage" 
      :alt="pokemon.name"
      class="pokemon-image"
      loading="lazy"
      @error="(e) => (e.target as HTMLImageElement).src = '/placeholder-pokemon.png'"
    >
    
    <div class="pokemon-info">
      <span class="pokemon-name">{{ formatName(pokemon.name) }}</span>
      <span class="pokemon-id">Nr. {{ formatId(pokemon.id) }}</span>
    </div>
    
    <div class="pokemon-types">
      <span 
        v-for="type in pokemon.types" 
        :key="type.slot"
        class="type-badge"
        :class="`type-${type.type.name}`"
      >
        {{ formatName(type.type.name) }}
      </span>
    </div>
    
    <!-- SVG Arrow Icon -->
    <svg 
      class="arrow-icon" 
      xmlns="http://www.w3.org/2000/svg" 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor"
    >
      <path 
        stroke-linecap="round" 
        stroke-linejoin="round" 
        stroke-width="2" 
        d="M9 5l7 7-7 7" 
      />
    </svg>
  </div>
</template>

<style scoped>
.pokemon-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  background: white;
  border-radius: 0.75rem;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  transition: all 0.2s ease-in-out;
  cursor: pointer;
  border: 1px solid transparent;
}

.pokemon-card:hover {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  transform: translateY(-2px);
  border-color: #e5e7eb;
}

.pokemon-image {
  width: 64px;
  height: 64px;
  object-fit: contain;
  flex-shrink: 0;
}

.pokemon-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 120px;
  flex-shrink: 0;
}

.pokemon-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
  line-height: 1.2;
}

.pokemon-id {
  font-size: 0.875rem;
  color: #6b7280;
  font-weight: 400;
}

.pokemon-types {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  flex: 1;
}

.type-badge {
  padding: 0.375rem 0.875rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 500;
  color: white;
  text-transform: capitalize;
  white-space: nowrap;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

.type-normal {
  background: linear-gradient(135deg, #a8a878 0%, #9c9c6f 100%);
}

.type-fire {
  background: linear-gradient(135deg, #f08030 0%, #dd6610 100%);
}

.type-water {
  background: linear-gradient(135deg, #6890f0 0%, #386ceb 100%);
}

.type-electric {
  background: linear-gradient(135deg, #f8d030 0%, #f0c108 100%);
  color: #333;
}

.type-grass {
  background: linear-gradient(135deg, #78c850 0%, #5ca935 100%);
}

.type-ice {
  background: linear-gradient(135deg, #98d8d8 0%, #69c6c6 100%);
}

.type-fighting {
  background: linear-gradient(135deg, #c03028 0%, #9d2721 100%);
}

.type-poison {
  background: linear-gradient(135deg, #a040a0 0%, #803380 100%);
}

.type-ground {
  background: linear-gradient(135deg, #e0c068 0%, #d4a82f 100%);
}

.type-flying {
  background: linear-gradient(135deg, #a890f0 0%, #9180c4 100%);
}

.type-psychic {
  background: linear-gradient(135deg, #f85888 0%, #f61c5d 100%);
}

.type-bug {
  background: linear-gradient(135deg, #a8b820 0%, #8d9a1b 100%);
}

.type-rock {
  background: linear-gradient(135deg, #b8a038 0%, #93802d 100%);
}

.type-ghost {
  background: linear-gradient(135deg, #705898 0%, #554374 100%);
}

.type-dragon {
  background: linear-gradient(135deg, #7038f8 0%, #4c08ef 100%);
}

.type-dark {
  background: linear-gradient(135deg, #705848 0%, #513f34 100%);
}

.type-steel {
  background: linear-gradient(135deg, #b8b8d0 0%, #9797ba 100%);
}

.type-fairy {
  background: linear-gradient(135deg, #ee99ac 0%, #ec6b8f 100%);
}

.arrow-icon {
  width: 24px;
  height: 24px;
  color: #9ca3af;
  flex-shrink: 0;
  transition: all 0.2s ease;
  margin-left: auto;
}

.pokemon-card:hover .arrow-icon {
  color: #4b5563;
  transform: translateX(4px);
}

@media (max-width: 768px) {
  .pokemon-card {
    padding: 0.875rem 1rem;
    gap: 0.75rem;
  }

  .pokemon-image {
    width: 56px;
    height: 56px;
  }

  .pokemon-name {
    font-size: 1rem;
  }

  .pokemon-id {
    font-size: 0.8125rem;
  }

  .type-badge {
    padding: 0.25rem 0.625rem;
    font-size: 0.8125rem;
  }

  .arrow-icon {
    width: 20px;
    height: 20px;
  }
}

@media (max-width: 480px) {
  .pokemon-card {
    padding: 0.75rem;
    gap: 0.625rem;
  }

  .pokemon-image {
    width: 48px;
    height: 48px;
  }

  .pokemon-info {
    min-width: 100px;
  }

  .pokemon-name {
    font-size: 0.9375rem;
  }

  .pokemon-types {
    gap: 0.375rem;
  }

  .type-badge {
    font-size: 0.75rem;
    padding: 0.25rem 0.5rem;
  }
}
</style>