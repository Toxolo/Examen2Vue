<template>
  <div>
    <h1>Productes</h1>

    <button @click="logout">Tancar Sessió</button>

    <div v-for="p in productes" :key="p.id" class="producte">
      <h3>{{ p.color }}</h3>
      <img :src="p.image" width="150" />
      <p>{{ p.details }}</p>

      <details>
        <summary>Fer una review</summary>

        <textarea v-model="reviewComent[p.id]" placeholder="Comentari"></textarea><br>

        <label>Rating: </label>
        <div class="stars">
          <span
            v-for="n in 5"
            :key="n"
            class="star"
            :class="{ filled: n <= reviewRating[p.id] }"
            @click="setRating(p.id, n)"
          >★</span>
        </div>
        <br>

        <label>
          Recomanes?
          <input type="checkbox" v-model="reviewRec[p.id]" />
        </label>

        <button @click="enviarReview(p.id)">Enviar</button>
      </details>

      <!-- Aquí mostrem les reviews existents -->
      <div v-if="productReviews[p.id]?.length">
        <h4>Reviews existents:</h4>
        <ul>
          <li v-for="r in productReviews[p.id]" :key="r.usuari + r.coment">
            <strong>{{ r.usuari }}</strong>: {{ r.coment }} 
            (<span v-for="n in 5" :key="n" class="star" :class="{ filled: n <= r.rating }">★</span>) 
            | Recomana: {{ r.reccomend ? 'Sí' : 'No' }}
          </li>
        </ul>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "../api/axios";
import { useRouter } from "vue-router";

const router = useRouter();
const productes = ref([]);

const productReviews = ref({}); // <-- Cal declarar-ho!
const reviewComent = ref({});
const reviewRating = ref({});
const reviewRec = ref({});

async function carregarProductes() {
  const res = await api.get("/productes");
  productes.value = res.data;
}

async function carregarReviews(id) {
  const res = await api.get(`/productes/${id}/reviews`);
  productReviews.value[id] = res.data;
}

async function logout() {
  await api.post("/logout");
  router.push("/");
}

function setRating(id, value) {
  reviewRating.value[id] = value;
}

async function enviarReview(id) {
  await api.post("/reviews", {
    producte_id: id,
    coment: reviewComent.value[id],
    rating: reviewRating.value[id],
    reccomend: reviewRec.value[id]
  });
  await carregarReviews(id); // refresca les reviews després d’enviar
  alert("Review enviada!");
}

onMounted(async () => {
  await carregarProductes();
  for (const p of productes.value) {
    await carregarReviews(p.id);
  }
});
</script>

<style>
.producte { border: 1px solid #ccc; padding: 10px; margin: 10px; }

.stars {
  display: inline-block;
}

.star {
  font-size: 24px;
  cursor: pointer;
  color: gray;
}

.star.filled {
  color: gold;
}
</style>

<!-- <template>
  <div>
    <h1>Productes</h1>

    <button @click="logout">Tancar Sessió</button>

    <div v-for="p in productes" :key="p.id" class="producte">
      <h3>{{ p.color }}</h3>
      <img :src="p.image" width="150" />
      <p>{{ p.details }}</p>

      <details>
        <summary>Fer una review</summary>

        <textarea v-model="reviewComent[p.id]" placeholder="Comentari"></textarea><br>

        <label>Rating: </label>
        <input type="number" min="0" max="5" v-model="reviewRating[p.id]" /><br>

        <label>
          Recomanes?
          <input type="checkbox" v-model="reviewRec[p.id]" />
        </label>

        <button @click="enviarReview(p.id)">Enviar</button>
      </details>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "../api/axios";
import { useRouter } from "vue-router";

const router = useRouter();
const productes = ref([]);

const reviewComent = ref({});
const reviewRating = ref({});
const reviewRec = ref({});

async function carregarProductes() {
  const res = await api.get("/productes");
  productes.value = res.data;
}

async function logout() {
  await api.post("/logout");
  router.push("/");
}

async function enviarReview(id) {
  await api.post("/reviews", {
    producte_id: id,
    coment: reviewComent.value[id],
    rating: reviewRating.value[id],
    reccomend: reviewRec.value[id]
  });

  alert("Review enviada!");
}

onMounted(carregarProductes);
</script>

<style>
.producte { border: 1px solid #ccc; padding: 10px; margin: 10px; }
</style> -->




<!-- versio 2 -->

<!-- <template>
  <div>
    <h1>Productes</h1>

    <button @click="logout">Tancar Sessió</button>

    <div v-for="p in productes" :key="p.id" class="producte">
      <h3>{{ p.color }}</h3>
      <img :src="p.image" width="150" />
      <p>{{ p.details }}</p>

      <details>
        <summary>Fer una review</summary>

        <textarea v-model="reviewComent[p.id]" placeholder="Comentari"></textarea><br>

        <label>Rating: </label>
        <div class="stars">
          <span
            v-for="n in 5"
            :key="n"
            class="star"
            :class="{ filled: n <= reviewRating[p.id] }"
            @click="setRating(p.id, n)"
          >★</span>
        </div>
        <br>

        <label>
          Recomanes?
          <input type="checkbox" v-model="reviewRec[p.id]" />
        </label>

        <button @click="enviarReview(p.id)">Enviar</button>
        
      </details>
      
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "../api/axios";
import { useRouter } from "vue-router";

const router = useRouter();
const productes = ref([]);

const reviewComent = ref({});
const reviewRating = ref({});
const reviewRec = ref({});

async function carregarProductes() {
  const res = await api.get("/productes");
  productes.value = res.data;
}

async function logout() {
  await api.post("/logout");
  router.push("/");
}

function setRating(id, value) {
  reviewRating.value[id] = value;
}

async function carregarReviews(id) {
  const res = await api.get(`/productes/${id}/reviews`);
  productReviews.value[id] = res.data;
}

async function enviarReview(id) {
  await api.post("/reviews", {
    producte_id: id,
    coment: reviewComent.value[id],
    rating: reviewRating.value[id],
    reccomend: reviewRec.value[id]
  });
    await carregarReviews(id); // refresca les reviews després d’enviar

  alert("Review enviada!");
}

// onMounted(carregarProductes);

onMounted(async () => {
  await carregarProductes();
  for (const p of productes.value) {
    await carregarReviews(p.id);
  }
});
</script>

<style>
.producte { border: 1px solid #ccc; padding: 10px; margin: 10px; }

.stars {
  display: inline-block;
}

.star {
  font-size: 24px;
  cursor: pointer;
  color: gray;
}

.star.filled {
  color: gold;
}
</style> -->
