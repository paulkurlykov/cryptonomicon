<template>
  <div class="container mx-auto flex flex-col items-center bg-gray-100 p-4">
    <div class="container">
      <AddTickers
        v-model="tickerInputValue"
        :coinList="filteredCoinList"
        :ticker-error-message="tickerErrorMessage"
        :test-prop-sync.sync="testPropSync"
        @click-on-btn="addNewTicker"
        @on-focus="removeTickerErrorMessage"
        @on-keydown="handleInputKeydown"
        @click-on-suggestion="pasteTickerName($event)"
        @open-modal="handleOpenModal"
      />

      <hr
        v-if="tickers.length"
        class="w-full border-t border-gray-600 my-4"
      />

      <!-- GRID SECTION -->

      <section class="flex flex-col">
        <div class="flex justify-between">
          <TextFilter v-model="tickerFilterValue" />
          <PaginationControl
            v-if="filteredTickers.length > 4"
            :current-page="currentPage"
            :total-pages="totalPages"
            @click-on-back="prevPage"
            @click-on-next="nextPage"
          />
        </div>

        <Tickers
          :paginated-tickers="paginatedTickers"
          :selected-ticker="selectedTicker"
          @delete-ticker="handleDeleteTicker"
          @select-ticker="handleSelectTicker"
        />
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
        <Graph
          :graph-items="normalizedGraph"
          :selected-ticker="selectedTicker"
          @hide-graphs="hideGraphs"
        />
      </section>
    </div>

    <ModalRoot />
  </div>
</template>

<script>
import {
  getFullCoinList,
  subscribeToTickersOnWs,
  addSubscriberOfTicker,
  removeSubscriberOfTicker
} from '@/api/index.js';
import iconCross from './assets/close-cross-in-circular-outlined-interface-button-svgrepo-com.svg';
import AddTickers from './components/AddTickers/AddTickers.vue';
import TextFilter from '@/components/TextFilter/TextFilter.vue';
import PaginationControl from './components/Pagination/PaginationControl.vue';
import Tickers from '@/components/Tickers/Tickers.vue';
import Graph from '@/components/Graph/Graph.vue';
import ModalBus from '@/events/modalBus.js';
import ModalRoot from '@/components/Modal/ModalRoot.vue';
import DangerModal from './components/Modal/DangerModal.vue';

export default {
  components: { Tickers, AddTickers, TextFilter, PaginationControl, Graph, ModalRoot },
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
      testPropSync: 'toster',

      modaPayload: {
        modalComponent: DangerModal,
        modalProps: {},
        modalOptions: {},
        modalEventListeners: {}
      }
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
      console.log(ticker);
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
    },
    handleOpenModal() {
      ModalBus.$emit('open-modal', this.modaPayload);
    },
    handleCloseModal() {
      ModalBus.$emit('close-modal');
    }
  }
};
</script>

<style src="./globalStyles.css"></style>
