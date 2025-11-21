<template>
  <div class="p-8">
    <select
      class="p-0"
      v-model="selectedTab"
    >
      <option value="techcrunch">TechCrunch</option>
      <option value="starwars">StarWars</option>
    </select>
    <hr />
    <TechCrunch v-if="selectedTab === 'techcrunch'" />
    <StarWars v-if="selectedTab === 'starwars'" />
  </div>
</template>

<script>
import TechCrunch from '@/pages/ReusePage/TechCrunch.vue';
import StarWars from '@/pages/ReusePage/StarWars.vue';

export default {
  name: 'ReusePage',
  components: {
    TechCrunch,
    StarWars
  },
  data() {
    return {
      selectedTab: 'techcrunch'
    };
  },

  watch: {
    selectedTab() {
      window.location.hash = '';
    }
  }
};
</script>

<style></style>
