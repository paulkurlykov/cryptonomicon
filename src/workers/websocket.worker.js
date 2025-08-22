// const API_BASE_URL = 'https://min-api.cryptocompare.com';
const API_KEY = 'b5959faf85ab649e82c170e837feebf2da84cff6735c153b3a5004c1f2af47c3';
const API_WS_URL = `wss://streamer.cryptocompare.com/v2`;

// ws-worker.js (классический скрипт, не модуль)
const ports = [];
let websocket = null;
let newTicker;

console.log('44');
console.log(self);

self.onconnect = e => {
  console.log('55');

  const port = e.ports[0];
  ports.push(port);

  port.addEventListener('message', event => {
    const { type, payload } = event.data;

    if (type === 'INIT') {
      console.log('33');

      if (!websocket) {
        websocket = new WebSocket(`${API_WS_URL}?api_key=${API_KEY}`);
        websocket.addEventListener('open', () => broadcast({ type: 'STATUS', payload: 'connected' }));
        websocket.addEventListener('message', msg => {
          const data = JSON.parse(msg.data);

          if (data.TYPE === '500') {
            broadcast({ type: 'INVALID_TICKER', payload: data });
            const wrongName = extractTickerNameFromRequest(data.PARAMETER);
            const wrongCurrency = extractCurrencyNameFromRequest(data.PARAMETER);

            if (wrongName == null) return;
            if (wrongCurrency === 'USD') {
              addSubscriberOfTicker(wrongName, 'BTC');
            }
            if (wrongCurrency === 'BTC') {
              newTicker = {
                name: wrongName,
                isExists: false
              };

              //   handleNewTicker(newTicker);
              postMessage({ type: 'TICKER_UPDATE', payload: newTicker });
            }
          }

          if (data.TYPE === '5') {
            newTicker = {
              name: data.FROMSYMBOL,
              value: data.PRICE,
              isExists: true
            };

            // handleNewTicker(newTicker);
            postMessage({ type: 'TICKER_UPDATE', payload: newTicker });
          }
          broadcast({ type: 'MESSAGE', payload: msg.data });
        });
        websocket.addEventListener('close', () => broadcast({ type: 'STATUS', payload: 'disconnected' }));
        websocket.addEventListener('error', err => broadcast({ type: 'ERROR', payload: String(err) }));
      }
    }

    if (type === 'SUBSCRIBE') {
      const subs = payload.map(n => `5~CCCAGG~${n}~USD`);
      const request = JSON.stringify({ action: 'SubAdd', subs });
      const send = () => websocket && websocket.readyState === WebSocket.OPEN && websocket.send(request);
      websocket?.readyState === WebSocket.OPEN ? send() : websocket?.addEventListener('open', send, { once: true });
    }

    if (type === 'ADD-SUB') {
      const { tickerName, currency } = payload;

      addSubscriberOfTicker(tickerName, currency);
    }

    if (type === 'REMOVE-SUB') {
      const { tickerName, currency } = payload;

      removeSubscriberOfTicker(tickerName, currency);
    }
  });

  port.start();
};

function broadcast(message) {
  for (const p of ports) p.postMessage(message);
}

function extractTickerNameFromRequest(str) {
  const match = str.match(/^5~CCCAGG~(.+?)~(USD|BTC)$/);

  if (match) {
    const result = match[1];
    return result;
  } else {
    return null;
  }
}

function extractCurrencyNameFromRequest(str) {
  const match = str.match(/(?:[^~]*~){3}(.*)/);
  return match ? match[1] : '';
}

function addSubscriberOfTicker(tickerName, currency = 'USD') {
  const request = JSON.stringify({
    action: 'SubAdd',
    subs: [`5~CCCAGG~${tickerName}~${currency}`]
  });
  console.log('adding sub, sending request', request);
  websocket.send(request);
}

function removeSubscriberOfTicker(tickerName, currency = 'USD') {
  const request = JSON.stringify({
    action: 'SubRemove',
    subs: [`5~CCCAGG~${tickerName}~${currency}`]
  });

  console.log('removing sub, sending request', request);
  websocket.send(request);
}
