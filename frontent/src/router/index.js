import { createRouter, createWebHistory } from "vue-router";
import LoginView from "../views/LoginView.vue";
import ProductesView from "../views/ProductesView.vue";

const routes = [
  { path: "/", component: LoginView },
  { path: "/productes", component: ProductesView }
];

export default createRouter({
  history: createWebHistory(),
  routes
});
