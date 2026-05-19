import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import router from './router'
import './style.css'
import './styles/index.css'

const app = createApp(App)
const pinia = createPinia()

// Element Plus 图标已按需导入（通过 unplugin-vue-components）
// 不需要全量注册，组件中直接使用即可

app.use(pinia)
app.use(router)
app.use(ElementPlus)

app.mount('#app')
