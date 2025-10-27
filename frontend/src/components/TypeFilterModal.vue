<script setup lang="ts">
import { ref } from 'vue';
import { PokemonTypeName } from '@/types';

interface Props {
  isOpen: boolean;
  selectedTypes: string[];
}

const props = defineProps<Props>();

const emit = defineEmits<{
  close: [];
  apply: [types: string[]];
}>();

const localSelectedTypes = ref<string[]>([...props.selectedTypes]);

const pokemonTypes = [
  { value: PokemonTypeName.Normal, label: 'Normal' },
  { value: PokemonTypeName.Fire, label: 'Fire' },
  { value: PokemonTypeName.Water, label: 'Water' },
  { value: PokemonTypeName.Electric, label: 'Electric' },
  { value: PokemonTypeName.Grass, label: 'Grass' },
  { value: PokemonTypeName.Ice, label: 'Ice' },
  { value: PokemonTypeName.Fighting, label: 'Fighting' },
  { value: PokemonTypeName.Poison, label: 'Poison' },
  { value: PokemonTypeName.Ground, label: 'Ground' },
  { value: PokemonTypeName.Flying, label: 'Flying' },
  { value: PokemonTypeName.Psychic, label: 'Psychic' },
  { value: PokemonTypeName.Bug, label: 'Bug' },
  { value: PokemonTypeName.Rock, label: 'Rock' },
  { value: PokemonTypeName.Ghost, label: 'Ghost' },
  { value: PokemonTypeName.Dragon, label: 'Dragon' },
  { value: PokemonTypeName.Dark, label: 'Dark' },
  { value: PokemonTypeName.Steel, label: 'Steel' },
  { value: PokemonTypeName.Fairy, label: 'Fairy' },
];

const toggleType = (type: string) => {
  const index = localSelectedTypes.value.indexOf(type);
  if (index > -1) {
    localSelectedTypes.value.splice(index, 1);
  } else {
    localSelectedTypes.value.push(type);
  }
};

const clearAll = () => {
  localSelectedTypes.value = [];
};

const apply = () => {
  emit('apply', localSelectedTypes.value);
  emit('close');
};

const close = () => {
  emit('close');
};
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="isOpen" class="modal-overlay" @click="close">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <h2 class="modal-title">Filter by Type</h2>
            <button @click="close" class="close-button">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div class="type-grid">
            <button
              v-for="type in pokemonTypes"
              :key="type.value"
              class="type-button"
              :class="[
                `type-${type.value}`,
                { active: localSelectedTypes.includes(type.value) }
              ]"
              @click="toggleType(type.value)"
            >
              {{ type.label }}
              <svg
                v-if="localSelectedTypes.includes(type.value)"
                class="check-icon"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </button>
          </div>

          <div class="actions">
            <button @click="clearAll" class="clear-button">
              Clear
            </button>
            <button @click="apply" class="apply-button">
              Apply ({{ localSelectedTypes.length }})
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 1.5rem 1.5rem 0 0;
  width: 100%;
  max-width: 600px;
  padding: 1.5rem;
  padding-bottom: 2rem;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.modal-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
}

.close-button {
  background: #f3f4f6;
  border: none;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s;
}

.close-button:hover {
  background: #e5e7eb;
}

.close-button svg {
  width: 18px;
  height: 18px;
  color: #6b7280;
}

.type-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.type-button {
  padding: 0.875rem 1rem;
  border: 2px solid transparent;
  border-radius: 0.75rem;
  font-size: 0.9375rem;
  font-weight: 500;
  color: white;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.type-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.type-button.active {
  border-color: #fff;
  box-shadow: 0 0 0 2px currentColor;
}

.check-icon {
  width: 18px;
  height: 18px;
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

.actions {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.75rem;
}

.clear-button {
  padding: 1rem 1.5rem;
  background: #f3f4f6;
  color: #374151;
  border: none;
  border-radius: 0.75rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.clear-button:hover {
  background: #e5e7eb;
}

.apply-button {
  padding: 1rem;
  background: #1f2937;
  color: white;
  border: none;
  border-radius: 0.75rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.apply-button:hover {
  background: #111827;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: transform 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-content {
  transform: translateY(100%);
}

.modal-leave-to .modal-content {
  transform: translateY(100%);
}

@media (min-width: 768px) {
  .modal-overlay {
    align-items: center;
  }

  .modal-content {
    border-radius: 1.5rem;
    padding-bottom: 1.5rem;
  }

  .type-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
