<template>
  <div
    v-if="formattedIcon"
    v-html="formattedIcon"
    class="icon-wrapper"
    :style="{ width: formattedIconSize, color }"
  ></div>
</template>

<script>
export default {
  name: 'IconBase',
  props: {
    icon: { type: String, required: true },
    size: {
      type: Number,
      default: 16
    },
    color: {
      type: String,
      default: 'currentColor'
    }
  },
  data() {
    return {
      formattedIcon: null
    };
  },
  computed: {
    formattedIconSize() {
      return String(this.size) + 'px';
    }
  },
  async mounted() {
    const res = await fetch(this.icon);
    let parsedSvg = await res.text();

    this.formattedIcon = parsedSvg.replace(/fill="[^"]*"/g, 'fill="currentColor"');
  }
};
</script>

<style>
.icon-wrapper {
  aspect-ratio: 1/1;
  transition: all ease-in 0.1s;
}

.icon-wrapper svg {
  width: 100%;
  height: 100%;
}

.icon-wrapper:hover {
  transform: scale(1.1);
  opacity: 0.75;
}
</style>
