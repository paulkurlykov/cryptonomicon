<template>
  <button
    type="button"
    :disabled="isDisabled"
    class="my-4 flex self-baseline items-center py-2 px-4 border border-transparent shadow-sm text-sm leading-4 font-medium rounded-full text-white bg-gray-600 hover:bg-gray-700 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
    @click="$emit('click')"
  >
    <slot>AUE</slot>
  </button>
</template>

<script>
export default {
  name: 'AddButton',
  components: {},
  props: {
    isDisabled: {
      type: Boolean,
      default: false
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
