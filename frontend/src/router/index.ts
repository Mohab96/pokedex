import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import PokemonDetailView from '@/views/PokemonDetailsView.vue'
import TeamDetailsView from '@/views/TeamDetailsView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/pokemon/:id',
      name: 'pokemon-detail',
      component: PokemonDetailView,
    },
    {
      path: '/team/:id',
      name: 'team-detail',
      component: TeamDetailsView,
    },
  ],
})

export default router
