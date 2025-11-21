<template>
  <div class="flex flex-col text-xl">
    <div class="flex mb-20">
      <label>
        <span> Category: </span>
        <select
          class="border border-solid border-gray radius-sm"
          v-model="selectedCategory"
          @input="handleChangeCategory"
        >
          <option
            v-for="category in availableCategories"
            :value="category.id"
            :key="category.id"
          >
            {{ category.name }}
          </option>
        </select>
      </label>
    </div>
    <hr />
    <div class="flex felx-col gap-4">
      <button
        :disabled="page === 1"
        @click="prevPage"
      >
        Prev
      </button>
      {{ page }}
      <button @click="nextPage">Next</button>
    </div>
    <hr />

    <ul class="flex flex-col gap-2 mt-8">
      <li
        v-for="item in items"
        :key="item.id"
        class="news-item"
      >
        <a
          target="_blank"
          :href="item.link"
          v-html="item.title?.rendered"
        ></a>
      </li>
    </ul>
  </div>
</template>
<script>
import { getPosts, getCategories } from '@/api/index.js';

export default {
  data() {
    return {
      items: [],
      categories: [],
      selectedCategory: null,
      itemsPerPage: 10
    };
  },
  computed: {
    availableCategories() {
      return [{ id: null, name: '(no category)' }, ...this.categories];
    },
    totalPages() {
      return Math.ceil(this.items.length / this.itemsPerPage);
    },
    page() {
      const curPage = this.$route.query.page;
      if (!curPage) return 1;

      return +curPage;
    }
  },
  methods: {
    async loadCategories() {
      this.categories = await getCategories();
    },

    async loadPosts() {
      console.log('load posts...');
      if (!this.selectedCategory) {
        return;
      }

      this.items = await getPosts({
        page: this.page,
        filters: { categories: this.selectedCategory }
      });
    },
    nextPage() {
      if (this.items.length < this.itemsPerPage) return;

      this.setUrlParams('page', +this.page + 1);
    },
    prevPage() {
      if (this.page == 1) return;

      this.setUrlParams('page', +this.page - 1);
    },
    setUrlParams(prop, val) {
      this.$router.push({
        query: {
          ...this.$route.query,
          [prop]: String(val)
        }
      });
    },
    setLocalStorageFromURL() {
      localStorage.setItem('page', this.page);
      if (!this.selectedCategory) return;
      localStorage.setItem('category', this.selectedCategory);
    },
    initLocalStorageValues() {
      const page = localStorage.getItem('page') || 1;
      this.setUrlParams('page', page);

      const category = localStorage.getItem('category');
      const urlParams = new URLSearchParams(window.location.search);
      if (category && !urlParams.has('category')) {
        console.log('hoop');
        this.setUrlParams('category', category);
      }
    },
    syncUrlAndData() {
      const params = new URLSearchParams(window.location.search);
      if (params.has('category')) {
        const category = params.get('category');
        if (category != null) {
          this.selectedCategory = category;
        }
      }
    },
    handleChangeCategory() {
      this.setUrlParams('page', 1);
    }
  },

  created() {
    this.loadCategories();
    this.loadPosts();
    this.initLocalStorageValues();
    this.syncUrlAndData();
  },

  watch: {
    page() {
      this.loadPosts();
      this.setLocalStorageFromURL();
    },
    selectedCategory() {
      console.log('dfdfdfdfdfdfdfdfdfdf')
      // this.setUrlParams('category', this.selectedCategory);
      this.setLocalStorageFromURL();
      this.loadPosts();
    }
  }
};
</script>

<style scoped>
.news-item {
  border: 1px solid rgb(172, 172, 172);
  border-radius: 15px;
  padding: 8px;
  font-size: 16px;
  transition: color 0.1s ease-in;
}

.news-item:hover {
  color: rgb(171, 181, 133);
}
</style>
