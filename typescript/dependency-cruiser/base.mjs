/**
 * 依存の向きの共通の決まりと、読み方の設定。使う側は、これを広げて自分の決まりを足す。
 * @type {import("dependency-cruiser").IConfiguration}
 */
export default {
  forbidden: [
    {
      name: "no-circular",
      comment: "循環した依存は、読み込みの順で動きが変わり、分けて直せなくなる。",
      severity: "error",
      from: {},
      to: { circular: true },
    },
    {
      name: "not-to-unresolvable",
      comment: "解決できない import は、動かして初めて落ちる。",
      severity: "error",
      from: {},
      to: { couldNotResolve: true },
    },
    {
      name: "no-test-from-production",
      comment: "テストのコードを、テスト以外から読まない。",
      severity: "error",
      from: { pathNot: "(^tests/|\\.(test|spec)\\.)" },
      to: { path: "(^tests/|\\.(test|spec)\\.)" },
    },
  ],
  options: {
    parser: "swc",
    doNotFollow: { path: "node_modules" },
    tsConfig: { fileName: "tsconfig.json" },
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default"],
    },
  },
};
