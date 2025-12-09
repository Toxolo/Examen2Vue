import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";

createApp(App).use(router).mount("#app");



// import { createApp } from 'vue'
// import App from './App.vue'
// import './assets/main.css'
// import axios from 'axios'

// const app = createApp(App);

// axios.defaults.baseURL = 'http://localhost:3000';

// app.config.globalProperties.$axios = axios;

// app.mount('#app')