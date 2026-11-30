import { createRouter, createWebHistory } from 'vue-router'
import { redirectLegacyHash } from '@/router/legacyHash'
import { scrollBehavior } from '@/router/scroll'
import { homePath, homeSections, sectionLink } from '@/router/sections'

const router = createRouter({
  // Deep links rely on the index.html rewrite in vercel.json.
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      // One record for every section, so moving between them scrolls without remounting the page.
      path: homePath,
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
      meta: { fullBleedHero: true },
      beforeEnter: redirectLegacyHash,
    },
    // Old /destinations and /fleet links land on their cards in About.
    {
      path: '/:card(destinations|fleet)',
      redirect: sectionLink(homeSections.about),
    },
    {
      path: '/crew',
      name: 'crew',
      component: () => import('@/views/CrewView.vue'),
    },
    {
      path: '/events',
      name: 'events',
      component: () => import('@/views/EventsView.vue'),
    },
    {
      // Looked up in the cached events list so no event id or path ever reaches vAMSYS.
      path: '/events/:slug',
      name: 'event',
      component: () => import('@/views/EventView.vue'),
      props: true,
    },
    {
      path: '/join',
      name: 'join',
      component: () => import('@/views/JoinView.vue'),
    },
    {
      path: '/privacy',
      name: 'privacy',
      component: () => import('@/views/PrivacyView.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
  scrollBehavior,
})

export default router
