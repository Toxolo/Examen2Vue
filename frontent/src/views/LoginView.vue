<template>
  <div class="login">
    <h1>Iniciar Sessió</h1>

    <input v-model="name" placeholder="Usuari" />
    <input v-model="password" placeholder="Contrasenya" type="password" />

    <button @click="login">Entrar</button>

    <p v-if="error" style="color:red">{{ error }}</p>
  </div>
</template>

<script setup>
import { ref } from "vue";
import api from "../api/axios";
import { useRouter } from "vue-router";

const router = useRouter();
const name = ref("");
const password = ref("");
const error = ref("");

async function login() {
  try {
    await api.post("/login", { name: name.value, password: password.value });
    router.push("/productes");
  } catch (err) {
    error.value = err.response?.data?.error || "Error inesperat";
  }
}
</script>
