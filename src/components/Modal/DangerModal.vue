<template>
  <Modal>
    <template #header> HEADER </template>

    <template #content> CONTENT </template>

    <template #footer>
      <div class="flex gap-10">
        <div>
          <input
            v-model="dangerInputValue"
            type="text"
            @change="handleFilledInput"
          />
        </div>
        <div>
          <AddButton :is-disabled="!isFilledValueCorrect">ОКЭЙ</AddButton>
        </div>
      </div>
    </template>
  </Modal>
</template>

<script>
import Modal from './Modal.vue';
import AddButton from '../AddButton.vue';

export default {
  name: 'componentName',
  components: { Modal, AddButton },
  props: {},
  data() {
    return {
      dangerInputValue: '',
      isFilledValueCorrect: false,
      correctValue: 'correct value'
    };
  },
  computed: {},
  created() {},
  methods: {
    handleFilledInput() {
      if (this.dangerInputValue === this.correctValue) this.isFilledValueCorrect = true;
    }
  }
};
</script>

<style scoped>
.class {
}
</style>
