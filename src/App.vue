<template>
  <div class="container mx-auto flex flex-col items-center bg-gray-100 p-4">
    <div class="container">
      <section>
        <div class="flex">
          <div class="max-w-xs">
            <label
              for="wallet"
              class="block text-sm font-medium text-gray-700"
              >Тикер</label
            >
            <div class="flex flex-col gap-2">
              <div class="mt-1 relative rounded-md shadow-md">
                <input
                  type="text"
                  name="wallet"
                  id="wallet"
                  class="block w-full pr-10 uppercase border-gray-300 text-gray-900 focus:outline-none focus:ring-gray-500 focus:border-gray-500 sm:text-md rounded-md placeholder:text-sm"
                  placeholder="Например DOGE"
                  v-model="tickerInputValue"
                  @focus="removeTickerErrorMessage"
                  @keydown="handleInputKeydown"
                />
              </div>
              <div
                v-if="filteredCoinList.length"
                class="flex bg-white shadow-md p-1 rounded-md shadow-md flex-wrap"
              >
                <span
                  v-for="(t, i) in filteredCoinList"
                  :key="i"
                  @click="pasteTickerName(t)"
                  class="inline-flex items-center px-2 m-1 rounded-md text-xs font-medium bg-gray-300 text-gray-800 cursor-pointer"
                >
                  {{ t }}
                </span>
              </div>
            </div>
            <div
              v-if="tickerErrorMessage"
              class="text-sm text-red-600"
            >
              {{ tickerErrorMessage }}
            </div>
          </div>
        </div>
        <AddButton @click="addNewTicker">
          <IconBase
            :icon="iconPlus"
            :color="'#ffffff'"
            :size="24"
          />
          Добавить
        </AddButton>
      </section>

      <hr
        v-if="tickers.length"
        class="w-full border-t border-gray-600 my-4"
      />

      <!-- GRID SECTION -->

      <section class="flex flex-col">
        <div class="flex justify-between">
          <div class="flex gap-10">
            <span class="text-2xl self-center">Filter</span>
            <input
              class="shadow-md block w-full pr-10 border-gray-300 text-gray-900 focus:outline-none focus:ring-gray-500 focus:border-gray-500 sm:text-xl rounded-md"
              type="text"
              v-model="tickerFilterValue"
            />
          </div>
          <div
            v-if="filteredTickers.length > 4"
            class="mr-16 flex justify-between gap-4"
          >
            <button
              class="active:translate-y-1 transition-all"
              :class="{ invisible: currentPage == '1' }"
              @click="prevPage"
            >
              ←
            </button>
            <span>{{ currentPage }}</span>
            <button
              class="active:translate-y-1 transition-all"
              :class="{ invisible: currentPage == totalPages }"
              @click="nextPage"
            >
              →
            </button>
          </div>
        </div>

        <dl class="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-4">
          <TickerItem
            v-for="ticker in paginatedTickers"
            :key="ticker.name"
            :ticker="ticker"
            :class="{
              'border-4': selectedTicker?.name === ticker?.name
            }"
            @delete-ticker="handleDeleteTicker"
            @select-ticker="handleSelectTicker"
          />
        </dl>
      </section>
      <hr
        v-if="tickers.length"
        class="w-full border-t border-gray-600 my-4"
      />

      <!-- GRAPH -->

      <section
        v-if="selectedTicker"
        class="relative"
      >
        <h3 class="text-lg leading-6 font-medium text-gray-900 my-8">WTF - {{ selectedTicker.name }}</h3>
        <div
          ref="graphBox"
          class="flex gap-1 items-end border-gray-600 border-b border-l h-64"
        >
          <div
            v-for="(bar, i) in normalizedGraph"
            ref="graphItem"
            :key="i"
            :style="{ height: `${bar}%` }"
            class="bg-purple-800 border w-10"
          ></div>
        </div>
        <button
          @click="hideGraphs"
          type="button"
          class="absolute top-0 right-0"
        >
          <IconBase
            :icon="iconCross"
            :size="30"
            :color="'rgb(107 33 168)'"
          />
        </button>
      </section>
    </div>
  </div>
</template>

<script>
import {
  getFullCoinList,
  subscribeToTickersOnWs,
  addSubscriberOfTicker,
  removeSubscriberOfTicker
} from '@/api/index.js';
import TickerItem from './components/TickerItem.vue';
import IconBase from './components/IconBase.vue';
import iconCross from './assets/close-cross-in-circular-outlined-interface-button-svgrepo-com.svg';
import iconPlus from './assets/iconPlus.svg';
import AddButton from './components/AddButton.vue';

export default {
  components: { TickerItem, IconBase, AddButton },
  data() {
    return {
      tickerInputValue: '',
      tickerFilterValue: '',
      currentTickerName: '',
      query: this.tickerInputValue?.toUpperCase(),
      tickers: [],
      selectedTicker: null,
      tickerErrorMessage: '',
      receivedTicker: null,
      graph: [],
      coinList: [],
      intervals: {},
      itemsPerPage: 4,
      windowWidth: window.innerWidth,
      graphBoxWidth: 0,
      graphItemWidth: 0,
      iconCross,
      iconPlus
    };
  },
  computed: {
    maxGraphItemsLength() {
      return Math.floor(this.graphBoxWidth / this.graphItemWidth) - 1 || 69;
    },
    paginatedTickers() {
      const start = this.itemsPerPage * (this.currentPage - 1);
      const end = this.currentPage * this.itemsPerPage;
      if (this.filteredTickers.length <= this.itemsPerPage) return this.filteredTickers;
      else return this.filteredTickers.slice(start, end);
    },
    totalPages() {
      return Math.ceil(this.tickers.length / this.itemsPerPage);
    },
    currentPage() {
      const currentPage = this.$route.query.currentPage;
      if (!currentPage) return '1';

      return currentPage;
    },
    filteredCoinList() {
      const q = this.tickerInputValue?.toUpperCase();
      if (q.length < 2) return [];

      return this.coinList
        .filter(coin => {
          return coin.startsWith(q);
        })
        .filter((_, index) => index < 4);
    },
    filteredTickers() {
      const q = this.tickerFilterValue?.toUpperCase();
      if (q.length < 2) return this.tickers;

      return this.tickers.filter(ticker => {
        return ticker.name.startsWith(q);
      });
    },
    normalizedGraph() {
      const maxValue = Math.max(...this.graph);
      const minValue = Math.min(...this.graph);

      if (maxValue === minValue) {
        return this.graph.map(() => 50);
      }

      return this.graph.map(price => 5 + ((price - minValue) * 95) / (maxValue - minValue));
    },
    tickerNames() {
      return this.tickers.map(t => t.name);
    }
  },
  watch: {
    tickerFilterValue(newValue) {
      this.pushFilterParametrToURL(newValue);
    },
    paginatedTickers() {
      if (this.paginatedTickers.length === 0 && this.currentPage > 1) {
        this.prevPage();
      }
    },
    windowWidth() {
      this.$forceUpdate();
    }
  },
  created() {
    this.tickers = JSON.parse(localStorage.getItem('tickers')) || [];

    // this.gettingPriceOnInterval();

    const { filter } = this.$route.query;

    if (filter) {
      this.tickerFilterValue = filter;
    }

    this.addQueryParametrToURL('currentPage', this.currentPage);
    this.updateTickers();
  },
  mounted() {
    this.setFullCoinList();
    window.addEventListener('resize', this.handleResizeWindow);
    this.updateElementsWidth();
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResizeWindow);
  },
  methods: {
    addNewTicker() {
      if (this.tickerInputValue === '') {
        this.tickerErrorMessage = 'Вы ничего не ввели';
        return;
      }

      if (this.tickers.some(t => t.name === this.tickerInputValue)) {
        this.tickerErrorMessage = 'Такой тикер уже есть';
        return;
      }

      this.removeTickerErrorMessage();

      const newTicker = { name: this.tickerInputValue.toUpperCase(), value: '0', isExists: true };
      this.tickers = [...this.tickers, newTicker];
      this.currentTickerName = this.tickerInputValue;

      localStorage.setItem('tickers', JSON.stringify(this.tickers));

      addSubscriberOfTicker(newTicker.name);
      this.tickerInputValue = '';
    },
    async updateTickers() {
      if (!this.tickers.length) return;

      console.log('UPDATING TICKERS...');

      await subscribeToTickersOnWs(this.tickerNames, newTicker => {
        this.tickers = this.tickers.map(ticker => {
          if (ticker.name === newTicker.name) {
            if (this.selectedTicker?.name === newTicker.name) {
              this.graph.push(newTicker.value);
              this.graph.length > this.maxGraphItemsLength && this.graph.shift();
            }
            return {
              ...ticker,
              value: newTicker.value,
              isExists: newTicker.isExists
            };
          }
          return ticker;
        });
      });
    },

    updateElementsWidth() {
      if (this.graph.length) {
        this.graphBoxWidth = this.$refs.graphBox.clientWidth;
        this.graphItemWidth = this.$refs.graphItem[0].clientWidth;
      }
    },
    handleDeleteTicker(cur) {
      const currentData = JSON.parse(localStorage.getItem('tickers'));
      const updatedData = currentData.filter(ticker => ticker.name !== cur);
      localStorage.removeItem('tickers');
      localStorage.setItem('tickers', JSON.stringify(updatedData));
      this.tickers = this.tickers.filter(t => t.name !== cur);
      removeSubscriberOfTicker(cur);
    },
    handleSelectTicker(ticker) {
      if (this.selectedTicker && this.selectedTicker.name === ticker.name) {
        return;
      }
      this.selectedTicker = ticker;
      this.graph = [];
    },
    hideGraphs() {
      this.selectedTicker = null;
    },
    removeTickerErrorMessage() {
      this.tickerErrorMessage = '';
    },
    pasteTickerName(name) {
      this.tickerInputValue = name;
    },
    async setFullCoinList() {
      const data = await getFullCoinList();
      console.log(data);
      this.coinList = Object.keys(data.Data);
    },
    addQueryParametrToURL(prop, val) {
      this.$router.push({
        query: {
          ...this.$route.query,
          [prop]: val
        }
      });
    },
    pushFilterParametrToURL(value) {
      const rest = Object.assign({}, this.$route.query);
      delete rest.filter;

      this.$router.push({
        query: value === '' ? rest : { ...rest, filter: value }
      });
    },
    nextPage() {
      if (this.currentPage == this.totalPages) return;

      this.addQueryParametrToURL('currentPage', +this.currentPage + 1);
    },
    prevPage() {
      if (this.currentPage == 1) return;

      this.addQueryParametrToURL('currentPage', +this.currentPage - 1);
    },
    handleInputKeydown(e) {
      if (e.key === 'Enter') {
        this.addNewTicker();
      }
    },
    handleResizeWindow() {
      this.windowWidth = window.innerWidth;
      this.updateElementsWidth();
    }
  }
};
</script>

<style src="./globalStyles.css"></style>
