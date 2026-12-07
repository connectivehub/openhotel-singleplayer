import Vue from 'vue'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

export const router = new VueRouter({
  mode: 'abstract',
  routes: [
    {
      path: '/splash',
      name: 'splash',
      component: () => import('./views/splash/splash.vue'),
    },
    {
      path: '/game',
      name: 'game',
      component: () => import('./views/game-page.vue'),
      meta: {
        keepAlive: true,
      },
    },
  ],
})

router.replace('/splash')
