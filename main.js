import App from './App'
// #ifndef VUE3
import Vue from 'vue'
import './uni.promisify.adaptor'
import plugins from './plugins' // plugins
import {config} from './config.js'
import { tabbar } from './components/tabbar/tabbar.vue'
Vue.use(plugins)
// 挂载全局 baseUrl，组件中可通过 this.$baseUrl 访问
console.log(config,'configconfig');
Vue.prototype.$baseUrl = config.baseURL
Vue.component('Tabbar', tabbar);
Vue.config.productionTip = false
App.mpType = 'app'
const app = new Vue({
  ...App
})
app.$mount()
// #endif

// #ifdef VUE3
import { createSSRApp } from 'vue'
import {config} from './config.js'
export function createApp() {
  const app = createSSRApp(App)
  // VUE3 全局挂载 baseUrl，组件中可通过 this.$baseUrl 访问
  // 注意：如果使用了 plugins，确保 plugins 使用 createApp 时也能访问
  
  app.config.globalProperties.$baseUrl = config.baseURL
  return {
    app
  }
}
// #endif
