<template>
  <div
    v-if="currentModal"
    class="overlay"
    ref="overlay"
  >
    <component
      :is="currentModal.component"
      v-bind="currentModal.props"
      @close-modal="handleCloseModal"
      v-on="currentModal.eventListeners"
    />
  </div>
</template>

<script>
import ModalBus from '@/events/modalBus.js';

export default {
  name: 'ModalRoot',
  components: {},
  props: {},
  data() {
    return {
      currentModal: null
    };
  },
  computed: {},
  mounted() {
    ModalBus.$on('open-modal', payload => {
      const { modalComponent, modalEventListeners = {}, modalProps = {}, modalOptions = {} } = payload;

      const newModal = {
        component: modalComponent,
        props: modalProps,
        eventListeners: modalEventListeners,
        options: modalOptions
      };
      this.currentModal = newModal;
    });
    ModalBus.$on('close-modal', this.handleCloseModal);

    // this.boundHandleOutsideClick = this.handleOutsideClick.bind(this);
    document.addEventListener('click', this.handleOutsideClick);
  },
  beforeDestroy() {
    ModalBus.$off('open-modal');
    ModalBus.$off('close-modal');
    document.removeEventListener('click', this.handleOutsideClick);
  },
  methods: {
    handleCloseModal() {
      this.currentModal = null;
    },
    handleOutsideClick(e) {
      console.log('dfdf');
      if (e.target === this.$refs.overlay) this.handleCloseModal();
    }
  }
};
</script>

<style scoped>
.class {
}
</style>
