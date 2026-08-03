import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import './styles/theme.css'
import './composables/useTheme'
import App from './App.vue'
import Dashboard from './views/Dashboard.vue'
import Inventory from './views/Inventory.vue'
import Orders from './views/Orders.vue'
import Demand from './views/Demand.vue'
import Spending from './views/Spending.vue'
import Reports from './views/Reports.vue'
import Snake from './views/Snake.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: Dashboard },
    { path: '/inventory', component: Inventory },
    { path: '/orders', component: Orders },
    { path: '/demand', component: Demand },
    { path: '/spending', component: Spending },
    { path: '/reports', component: Reports },
    { path: '/snake', component: Snake }
  ]
})

const app = createApp(App)
app.use(router)
app.mount('#app')
