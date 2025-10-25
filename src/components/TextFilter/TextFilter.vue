<template>
  <div class="flex gap-10">
    <span class="text-2xl self-center">Filter</span>
    <input
      class="shadow-md block w-full pr-10 border-gray-300 text-gray-900 focus:outline-none focus:ring-gray-500 focus:border-gray-500 sm:text-xl rounded-md"
      type="text"
      :value="value"
      @input="$emit('input', $event.target.value)"
    />
  </div>
</template>

<script>
export default {
  name: 'TextFilter',
  components: {},
  props: {
    value: {
      type: String,
      required: true
    }
  },
  data() {
    return {};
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
