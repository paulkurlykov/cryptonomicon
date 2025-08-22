import WebSocketWorker from '@/workers/websocket.worker?sharedworker';

const API_BASE_URL = 'https://min-api.cryptocompare.com';
const API_KEY = 'b5959faf85ab649e82c170e837feebf2da84cff6735c153b3a5004c1f2af47c3';
// const API_WS_URL = `wss://streamer.cryptocompare.com/v2`;
// const socket = new WebSocket(`${API_WS_URL}?api_key=${API_KEY}`);
let worker;
let ready;

export function initWs() {
  if (!worker) {
    worker = new WebSocketWorker({
      name: 'ws-shared'
    });
    worker.port.start();

    ready = new Promise((resolve) => {
      const onMsg = (e) => {
        if (e.data && e.data.type === 'READY') {
          worker.port.removeEventListener('message', onMsg);
          resolve();
        }
      };
      worker.port.addEventListener('message', onMsg);
    });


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

// export function subscribeToTickersOnWs(tickerNames, handleNewTicker) {
//   let newTicker = null;

//   const subs = tickerNames.map(name => `5~CCCAGG~${name}~USD`);

//   const request = JSON.stringify({
//     action: 'SubAdd',
//     subs: subs
//   });

//   socket.addEventListener('open', () => socket.send(request));

//   socket.addEventListener('message', e => {
//     const { data: responseData } = e;

//     const data = JSON.parse(responseData);

//     if (data.TYPE === '500') {
//       console.log('start handle 500-message...')
//       console.log('incoming parametr is ', data.PARAMETER)
//       const wrongName = extractTickerNameFromRequest(data.PARAMETER);
//       const wrongCurrency = extractCurrencyNameFromRequest(data.PARAMETER);

//       console.log('wrongName is ', wrongName);
//       console.log('wrongCurrency is ', wrongCurrency);

//       if (wrongName == null) return;

//       if (wrongCurrency === 'USD') {
//         console.log('hell USD');
//         addSubscriberOfTicker(wrongName, 'BTC');
//       }

//       if (wrongCurrency === 'BTC') {
//         console.log('hell BTC');
//         newTicker = {
//           name: wrongName,
//           isExists: false
//         };

//         handleNewTicker(newTicker);
//       }
//       console.log(subs);
//     }

//     if (data.TYPE === '5') {
//       newTicker = {
//         name: data.FROMSYMBOL,
//         value: data.PRICE,
//         isExists: true
//       };

//       handleNewTicker(newTicker);
//     }
//   });

//   socket.addEventListener('close', () => console.log('Websocket закрыт'));
//   socket.addEventListener('error', err => console.error('Ошибка Websocket, поймано в addEventListener', err));
// }

// export function addSubscriberOfTicker(tickerName, currency = 'USD') {
//   const request = JSON.stringify({
//     action: 'SubAdd',
//     subs: [`5~CCCAGG~${tickerName}~${currency}`]
//   });
//   console.log('adding sub, sending request', request);
//   socket.send(request);
// }

// export function removeSubscriberOfTicker(tickerName, currency = 'USD') {
//   const request = JSON.stringify({
//     action: 'SubRemove',
//     subs: [`5~CCCAGG~${tickerName}~${currency}`]
//   });

//   console.log('removing sub, sending request', request);
//   socket.send(request);
// }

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

// function extractTickerNameFromRequest(str) {
//   const match = str.match(/^5~CCCAGG~(.+?)~(USD|BTC)$/);

//   if (match) {
//     const result = match[1];
//     return result;
//   } else {
//     return null;
//   }
// }

// function extractCurrencyNameFromRequest(str) {
//   const match = str.match(/(?:[^~]*~){3}(.*)/);
//   return match ? match[1] : '';
// }
