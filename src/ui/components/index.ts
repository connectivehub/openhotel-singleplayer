import Vue from 'vue'

import Toolbar from './toolbar/toolbar.vue'
import Progress from './progress.vue'
import Notifications from './notifications/notifications.vue'
import ChatBar from './chat/chat-bar.vue'
import ChatLog from './chat/chat-log.vue'

Vue.component('oh-toolbar', Toolbar)
Vue.component('oh-progress', Progress)
Vue.component('oh-notifications', Notifications)
Vue.component('oh-chat-bar', ChatBar)
Vue.component('oh-chat-log', ChatLog)
