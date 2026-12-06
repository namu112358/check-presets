/** Vitest の共通の設定。使う側で `mergeConfig` に渡して足す。 */
export default {
  test: {
    allowOnly: false,
    retry: 0,
    passWithNoTests: false,
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
  },
};
