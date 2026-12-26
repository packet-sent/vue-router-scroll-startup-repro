import { createApp, h } from 'vue'
import { createRouter, createWebHistory, RouterView } from 'vue-router'
import * as filler from './filler.js'
window.filler = filler // unused application code, kept in the bundle
const router = createRouter({ history: createWebHistory(), routes: [{ path: '/', component: { render: () => h('h1', 'ready') } }] })
createApp({ render: () => h(RouterView) }).use(router).mount('#app')
router.isReady().then(() => { window.readyAt = performance.now() })
