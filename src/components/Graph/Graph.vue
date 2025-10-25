<template>
  <div>
    <h3 class="text-lg leading-6 font-medium text-gray-900 my-8">WTF - {{ selectedTicker.name }}</h3>
    <div
      ref="graphBox"
      class="flex gap-1 items-end border-gray-600 border-b border-l h-64"
    >
      <div
        v-for="(bar, i) in graphItems"
        ref="graphItem"
        :key="i"
        :style="{ height: `${bar}%` }"
        class="bg-purple-800 border w-10"
      ></div>
    </div>
    <button
      @click="$emit('hide-graphs')"
      type="button"
      class="absolute top-0 right-0"
    >
      <IconBase
        :icon="iconCross"
        :size="30"
        :color="'rgb(107 33 168)'"
      />
    </button>
  </div>
</template>

<script>
import iconCross from '@/assets/close-cross-in-circular-outlined-interface-button-svgrepo-com.svg';
import IconBase from '../IconBase.vue';

export default {
  name: 'Graph',
  components: { IconBase },
  props: ['graphItems', 'selectedTicker'],
  data() {
    return { iconCross };
  },
  computed: {},
  created() {},
  methods: {}
};
</script>

<style scoped>
.class {
}
</style>
