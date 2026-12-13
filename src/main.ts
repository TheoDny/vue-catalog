import { VueQueryPlugin } from '@tanstack/vue-query'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { createApp } from 'vue'
import App from './App.vue'
import { queryClient } from '@/lib/queryClient'
import router from './router'
import { useSessionStore } from './stores/session'

import './assets/index.css'

const app = createApp(App)
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)
app.use(router)
app.use(VueQueryPlugin, { queryClient })

const session = useSessionStore()
void session.load().catch(() => undefined)

app.mount('#app')
