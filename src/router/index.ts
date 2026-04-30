import { createRouter, createWebHashHistory } from 'vue-router'
import DataImport from '../views/DataImport.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'DataImport',
      component: DataImport,
    },
    {
      path: '/dashboard',
      name: 'Dashboard',
      component: () => import('../views/Dashboard.vue'),
    },
    {
      path: '/city-overview',
      name: 'CityOverview',
      component: () => import('../views/CityOverview.vue'),
    },
    {
      path: '/rider-details',
      name: 'RiderDetails',
      component: () => import('../views/RiderDetails.vue'),
    },
  ],
})

export default router
