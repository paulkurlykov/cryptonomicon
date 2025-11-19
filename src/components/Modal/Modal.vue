<template>
  <div class="modal">
    <div>
      <IconBase
        :icon="iconCross"
        :size="20"
        :color="'rgb(107 33 168)'"
        @click.native="handleCloseModal"
      />
    </div>
    <div class="flex flex-col">
      <div class="modal-header">
        <slot name="header"> HEADER </slot>
      </div>
      <div class="modal-content">
        <slot name="content"> CONTENT </slot>
      </div>
      <div class="modal-footer">
        <slot name="footer"> FOOTER </slot>
      </div>
    </div>
  </div>
</template>

<script>
import iconCross from '@/assets/close-cross-in-circular-outlined-interface-button-svgrepo-com.svg';
import IconBase from '../IconBase.vue';
import ModalBus from '@/events/modalBus.js';

export default {
  name: 'componentName',
  components: { IconBase },
  props: {},
  data() {
    return { iconCross };
  },
  computed: {},
  created() {},
  methods: {
    handleCloseModal() {
      ModalBus.$emit('close-modal');
    }
  }
};
</script>

<style scoped>
.class {
}
</style>
