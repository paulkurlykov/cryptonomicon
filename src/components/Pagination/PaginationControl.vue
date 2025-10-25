<template>
  <div class="mr-16 flex justify-between gap-4">
    <button
      class="active:translate-y-1 transition-all"
      :class="{ invisible: currentPage == '1' }"
      @click="$emit('click-on-back')"
    >
      ←
    </button>
    <span>{{ currentPage }}</span>
    <button
      class="active:translate-y-1 transition-all"
      :class="{ invisible: currentPage == totalPages }"
      @click="$emit('click-on-next')"
    >
      →
    </button>
  </div>
</template>

<script>
export default {
  name: 'PaginationControl',
  components: {},
  props: {
    currentPage: {
      type: [Number, String],
      required: true
    },
    totalPages: { type: [Number, String], required: true }
  }
};
</script>

<style scoped>
.class {
}
</style>
