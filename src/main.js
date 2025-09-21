import Vue from 'vue'
import App from './App.vue'
import router from './router'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'

// 引入Chart.js
import Chart from 'chart.js'

Vue.use(ElementUI)

Vue.config.productionTip = false

// 将Chart.js挂载到Vue原型上，方便全局使用
Vue.prototype.Chart = Chart

new Vue({
  router,
  render: h => h(App)
}).$mount('#app')