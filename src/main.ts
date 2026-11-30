// Self-hosted via the bundle; no font CDN.
import '@fontsource-variable/sora'
import './styles/main.css'
import './styles/third-party.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(router)

// Mounts once the first route has loaded, so sections below the content start off screen and reveal
// on scroll, not at load. A failed first navigation still mounts the app.
router.isReady().finally(() => app.mount('#app'))
