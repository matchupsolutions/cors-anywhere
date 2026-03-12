// Listen on a specific host via the HOST environment variable
var host = process.env.HOST || '0.0.0.0';
// Listen on a specific port via the PORT environment variable
var port = process.env.PORT || 8080;

var originBlacklist = parseEnvList(process.env.CORSANYWHERE_BLACKLIST);
var originWhitelist = parseEnvList(process.env.CORSANYWHERE_WHITELIST);

function parseEnvList(env) {
  if (!env) {
    return [];
  }
  return env.split(',');
}

var checkRateLimit = require('./lib/rate-limit')(process.env.CORSANYWHERE_RATELIMIT);

var cors_proxy = require('./lib/cors-anywhere');

cors_proxy.createServer({
  originBlacklist: originBlacklist,
  originWhitelist: originWhitelist,

  // Allow browser fetches and Wix backend fetches.
  requireHeader: ['origin', 'x-requested-with'],
  checkRateLimit: checkRateLimit,

  removeHeaders: [
    'cookie',
    'cookie2',

    // Heroku / proxy noise
    'x-request-start',
    'x-request-id',
    'via',
    'connect-time',
    'total-route-time',

    // Do not forward this proxy admission header to Zazzle
    'x-requested-with'
  ],

  // Make outbound requests to Zazzle look browser-like
  setHeaders: {
    'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36',
    'accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'accept-language': 'en-US,en;q=0.9',
    'cache-control': 'no-cache',
    'pragma': 'no-cache',
    'referer': 'https://www.zazzle.com/'
  },

  redirectSameOrigin: true,

  httpProxyOptions: {
    // Heroku already adds forwarding headers
    xfwd: false
  }

}).listen(port, host, function() {
  console.log('Running CORS Anywhere on ' + host + ':' + port);
});