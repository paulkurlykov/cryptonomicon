<template>
  <dl class="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-4">
    <TickerItem
      v-for="ticker in paginatedTickers"
      :key="ticker.name"
      :ticker="ticker"
      :class="{
        'border-4': selectedTicker?.name === ticker?.name
      }"
      @delete-ticker="$emit('delete-ticker', ticker)"
      @select-ticker="$emit('select-ticker', ticker)"
    />
  </dl>
</template>

<script>
import TickerItem from '@/components/Tickers/TickerItem.vue';

export default {
  name: 'Tickers',
  components: { TickerItem },
  props: {
    paginatedTickers: {
      type: Array,
      required: true
    },
    selectedTicker: {
      required: true
    }
  }
};
</script>

<style scoped></style>
