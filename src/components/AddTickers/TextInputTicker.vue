<template>
  <div class="max-w-xs">
    <label
      for="wallet"
      class="block text-sm font-medium text-gray-700"
      >Тикер</label
    >
    <div class="flex flex-col gap-2">
      <div class="mt-1 relative rounded-md shadow-md">
        <input
          type="text"
          name="wallet"
          id="wallet"
          class="block w-full pr-10 uppercase border-gray-300 text-gray-900 focus:outline-none focus:ring-gray-500 focus:border-gray-500 sm:text-md rounded-md placeholder:text-sm"
          placeholder="Например DOGE"
          :value="value"
          @input="$emit('input', $event.target.value)"
          @focus="$emit('on-focus')"
          @keydown="$emit('on-keydown', $event)"
        />
      </div>
      <div
        v-if="coinList.length"
        class="flex bg-white shadow-md p-1 rounded-md shadow-md flex-wrap"
      >
        <span
          v-for="(t, i) in coinList"
          :key="i"
          @click="$emit('click-on-suggestion', t)"
          class="inline-flex items-center px-2 m-1 rounded-md text-xs font-medium bg-gray-300 text-gray-800 cursor-pointer"
        >
          {{ t }}
        </span>
      </div>
    </div>
    <div
      v-if="tickerErrorMessage"
      class="text-sm text-red-600"
    >
      {{ tickerErrorMessage }}
    </div>
  </div>
</template>

<script>
export default {
  name: 'TextInputTicker',
  components: {},
  props: {
    value: {
      type: String,
      required: true
    },
    coinList: {
      type: Array,
      required: true
    },
    tickerErrorMessage: {
      type: String
    }
  },
  data() {
    return {};
  },
  created() {},
  methods: {}
};
</script>

<style scoped>
.class {
}
</style>
