<template>
  <section>
    <div class="flex flex-col">
      <TextInputTickerVue
        :value="value"
        :coin-list="coinList"
        :ticker-error-message="tickerErrorMessage"
        @input="$emit('input', $event)"
        @on-focus="$emit('on-focus')"
        @on-keydown="$emit('on-keydown', $event)"
        @click-on-suggestion="$emit('click-on-suggestion', $event)"
      />

      <AddButton @click="$emit('click-on-btn')">
        <IconBase
          :icon="iconPlus"
          :color="'#ffffff'"
          :size="24"
        />
        Добавить
      </AddButton>
      <AddButton
        @click="handleOpenModal"
        class="py-4 px-4"
      >
        Открыть модалку
      </AddButton>
    </div>
  </section>
</template>

<script>
import TextInputTickerVue from './TextInputTicker.vue';
import IconBase from '../IconBase.vue';
import AddButton from '../AddButton.vue';
import iconPlus from '@/assets/iconPlus.svg';

export default {
  name: 'AddTickers',
  components: { TextInputTickerVue, AddButton, IconBase },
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
    },
    testPropSync: {
      type: String,
      default: 'default'
    }
  },
  data() {
    return {
      iconPlus
    };
  },
  computed: {},
  created() {},
  methods: {
    handleOpenModal() {
      this.$emit('update:testPropSync', 'borabora');
      this.$emit('open-modal');
    }
  }
};
</script>

<style scoped>
.class {
}
</style>
