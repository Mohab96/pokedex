<script setup lang="ts">
import { computed } from 'vue';
import type { Team } from '@/types';

interface Props {
  team: Team;
  index?: number;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  click: [];
}>();

const colorClass = computed(() => {
  const colors = [
    'team-purple',
    'team-cyan',
    'team-pink',
    'team-orange',
    'team-green',
    'team-blue',
    'team-red',
    'team-yellow',
  ];
  
  if (props.index !== undefined) {
    return colors[props.index % colors.length];
  }
  
  const id = props.team.id;
  return colors[id % colors.length];
});

const handleClick = () => {
  emit('click');
};
</script>

<template>
  <div class="team-card" :class="colorClass" @click="handleClick">
    <h3 class="team-title">{{ team.name }}</h3>
    <p class="team-count">{{ team.pokemons.length }} pokemons</p>
  </div>
</template>

<style scoped>
.team-card {
  padding: 1.5rem;
  border-radius: 1rem;
  color: white;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  position: relative;
  overflow: hidden;
}

.team-card::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -20%;
  width: 200px;
  height: 200px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
}

.team-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
}

.team-purple {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.team-cyan {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.team-pink {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.team-orange {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
}

.team-green {
  background: linear-gradient(135deg, #30cfd0 0%, #330867 100%);
}

.team-blue {
  background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
}

.team-red {
  background: linear-gradient(135deg, #ff6a00 0%, #ee0979 100%);
}

.team-yellow {
  background: linear-gradient(135deg, #f7971e 0%, #ffd200 100%);
}

.team-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  position: relative;
  z-index: 1;
}

.team-count {
  font-size: 0.875rem;
  opacity: 0.9;
  position: relative;
  z-index: 1;
}

@media (max-width: 768px) {
  .team-card {
    padding: 1.25rem;
  }

  .team-title {
    font-size: 1.125rem;
  }
}
</style>