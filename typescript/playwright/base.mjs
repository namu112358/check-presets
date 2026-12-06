/** Playwright の共通の設定。使う側で `defineConfig({ ...base, ... })` に広げて足す。 */
export default {
  forbidOnly: true,
  retries: 0,
  failOnFlakyTests: true,
};
