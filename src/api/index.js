import WebSocketWorker from '@/workers/websocket.worker?sharedworker';

const API_BASE_URL = 'https://min-api.cryptocompare.com';
const API_KEY = 'b5959faf85ab649e82c170e837feebf2da84cff6735c153b3a5004c1f2af47c3';
// const API_WS_URL = `wss://streamer.cryptocompare.com/v2`;
// const socket = new WebSocket(`${API_WS_URL}?api_key=${API_KEY}`);
let worker;

export function initWs() {
  if (!worker) {
    worker = new WebSocketWorker({
      name: 'ws-shared'
    });
    worker.port.start();

    console.log('22');
    worker.port.postMessage({ type: 'INIT' });
  }
  return worker.port;
}

export function subscribeToTickersOnWs(tickerNames, handleNewTicker) {
  console.log('11');
  const port = initWs();

  console.log(worker);

  port.postMessage({ type: 'SUBSCRIBE', payload: tickerNames });

  port.onmessage = event => {
    const { type, payload } = event.data;

    if (type === 'TICKER_UPDATE') {
      handleNewTicker(payload);
    }

    if (type === 'INVALID_TICKER') {
      // здесь можешь обрабатывать TYPE=500 так же, как в старой функции
      console.warn('Invalid ticker:', payload.PARAMETER);
    }
  };
}

export async function getTickerPrice(tickers) {
  const tickersQuery = tickers.join(',');

  const path = `/data/price?fsym=${tickersQuery}&tsyms=USD&`;

  const finalUrl = `${API_BASE_URL}${path}&api_key=${API_KEY}`;

  try {
    const res = await fetch(finalUrl);
    const data = await res.json();

    return data;
  } catch (error) {
    console.error(error.message);
  }
}

export async function getFullCoinList() {
  const path = `/data/blockchain/list`;

  const totalUrl = `${API_BASE_URL}${path}?api_key=${API_KEY}`;

  try {
    const res = await fetch(totalUrl);

    if (!res.ok) throw new Error(`couldn't fetch coin list`);

    const data = await res.json();

    return data;
  } catch (error) {
    console.error(error.message);
  }
}

export function addSubscriberOfTicker(tickerName, currency = 'USD') {
  const port = initWs();
  port.postMessage({ type: 'ADD-SUB', payload: { tickerName, currency } });
}

export function removeSubscriberOfTicker(tickerName, currency = 'USD') {
  const port = initWs();
  port.postMessage({ type: 'REMOVE-SUB', payload: { tickerName, currency } });
}

export function getPosts({ page = 1, filters = {} } = {}) {
  const url = new URL("https://techcrunch.com/wp-json/wp/v2/posts");
  Object.entries({
    page,
    per_page: 10,
    ...filters,
  }).forEach(([key, value]) => {
    if (value !== null) {
      url.searchParams.append(key, value);
    }
  });
  return fetch(url).then((r) => r.json());
}

export function getCategories({ page = 1, filters = {} } = {}) {
  const url = new URL("https://techcrunch.com/wp-json/wp/v2/categories");
  return fetch(url).then((r) => r.json());
}
