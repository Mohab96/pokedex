<script setup lang="ts">
import { ref } from 'vue';
import type { SortOption } from '@/types';

interface Props {
  isOpen: boolean;
  currentSort: SortOption;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  close: [];
  apply: [sort: SortOption];
}>();

const selectedSort = ref<SortOption>(props.currentSort);

const sortOptions: { value: SortOption; label: string; icon: string }[] = [
  { value: 'name-asc', label: 'Alphabetically Ascending', icon: '↑' },
  { value: 'name-desc', label: 'Alphabetically Descending', icon: '↓' },
  { value: 'id-asc', label: 'Numerically Ascending', icon: '↑' },
  { value: 'id-desc', label: 'Numerically Descending', icon: '↓' },
];

const selectSort = (sort: SortOption) => {
  selectedSort.value = sort;
};

const apply = () => {
  emit('apply', selectedSort.value);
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
            <h2 class="modal-title">Sort by</h2>
            <button @click="close" class="close-button">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div class="sort-options">
            <button
              v-for="option in sortOptions"
              :key="option.value"
              class="sort-option"
              :class="{ active: selectedSort === option.value }"
              @click="selectSort(option.value)"
            >
              <span class="sort-icon">{{ option.icon }}</span>
              <span class="sort-label">{{ option.label }}</span>
              <svg
                v-if="selectedSort === option.value"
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

          <button @click="apply" class="apply-button">
            Apply
          </button>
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
  padding: 0;
}

.modal-content {
  background: white;
  border-radius: 1.5rem 1.5rem 0 0;
  width: 100%;
  max-width: 600px;
  padding: 1.5rem;
  padding-bottom: 2rem;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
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

.sort-options {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.sort-option {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  background: #f9fafb;
  border: 2px solid transparent;
  border-radius: 0.75rem;
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;
}

.sort-option:hover {
  background: #f3f4f6;
}

.sort-option.active {
  background: #eff6ff;
  border-color: #3b82f6;
}

.sort-icon {
  font-size: 1.25rem;
  color: #6b7280;
  width: 24px;
  text-align: center;
}

.sort-option.active .sort-icon {
  color: #3b82f6;
}

.sort-label {
  flex: 1;
  font-size: 1rem;
  color: #111827;
  font-weight: 500;
}

.check-icon {
  width: 20px;
  height: 20px;
  color: #3b82f6;
}

.apply-button {
  width: 100%;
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

/* Modal transitions */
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

/* Responsive */
@media (min-width: 768px) {
  .modal-overlay {
    align-items: center;
  }

  .modal-content {
    border-radius: 1.5rem;
    padding-bottom: 1.5rem;
  }
}
</style>
