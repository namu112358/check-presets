# TypeScript 向け

TypeScript と JavaScript のコードのための検査です。型（tsconfig）・Lint（Oxlint）・整形（Oxfmt）の 3 つを、それぞれ 1 つの道具に持たせます。

<!-- catalog:start -->

| もの | 場所 | 役目 |
| --- | --- | --- |
| tsconfig の土台 | `tsconfig.json` | 型の検査の厳しさ |
| Oxlint の設定 | `oxlint/base.json`・`oxlint/react.json`・`oxlint/next.json` | 書き方の誤りと、大きさの上限 |
| Oxfmt の設定 | `oxfmt.json` | 整形と、import の並べ替え |
| dependency-cruiser の設定 | `dependency-cruiser/base.mjs` | 依存の向きの共通の決まり |
| 依存の向きの合否 | `check-depcruise` のコマンド | dependency-cruiser の結果から合否を決める |
| jscpd の設定 | `jscpd.json` | コードの重複 |
| Vitest の設定 | `vitest/base.mjs` | テストの動かし方 |
| Playwright の設定 | `playwright/base.mjs` | 画面のテストの動かし方 |

<!-- catalog:end -->

## 使い方

入れ方は[トップの説明](../README.md#入れ方)にあります。あわせて、道具そのものを入れます。

```bash
npm install --save-dev --save-exact oxlint oxlint-tsgolint oxfmt
```

`.oxlintrc.json` は、次のように書きます。React と Next.js を使わないリポジトリは、その行を外します。

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "extends": [
    "./node_modules/textlint-rule-preset-check-presets/typescript/oxlint/base.json",
    "./node_modules/textlint-rule-preset-check-presets/typescript/oxlint/react.json",
    "./node_modules/textlint-rule-preset-check-presets/typescript/oxlint/next.json"
  ],
  "options": {
    "typeAware": true,
    "reportUnusedDisableDirectives": "error",
    "respectEslintDisableDirectives": false,
    "denyWarnings": true
  }
}
```

`options` は、継承では引き継がれないので、使う側に書きます。

`oxfmt.config.mjs`:

```js
import base from "textlint-rule-preset-check-presets/typescript/oxfmt.json" with { type: "json" };

export default base;
```

Oxfmt には `extends` がありません。JavaScript の設定ファイルで `oxfmt.json` を読み込み、そのまま返します。整形しないものがあれば、`{ ...base, ignorePatterns: [...base.ignorePatterns, "dist/**"] }` のように足します。

Oxfmt が自分で見つける設定ファイルは `.oxfmtrc.json` だけなので、`-c` で場所を渡します。エディタの拡張機能でも、設定ファイルの場所を指定します。

整形のあとは、`format:check` を流して確かめます。1 回の整形で直りきらず、もう一度かけると変わることがあります。

`tsconfig.json` は、次のように書きます。`extends` に並べたものは、後ろが前を上書きします。

```json
{
  "extends": ["textlint-rule-preset-check-presets/typescript/tsconfig.json"]
}
```

`package.json` の `scripts`:

```json
{
  "typecheck": "tsc --noEmit",
  "lint": "oxlint",
  "format": "oxfmt -c oxfmt.config.mjs",
  "format:check": "oxfmt -c oxfmt.config.mjs --check"
}
```

## 型（tsconfig）

| 設定 | 理由 |
| --- | --- |
| `strict` | 型の検査の土台 |
| `noUncheckedIndexedAccess` | 配列や表を添え字で読んだ値は、無いことがある。無い場合を書かせる |
| `verbatimModuleSyntax` | 型だけの import を `import type` と書かせ、実行のときに残る import を見た目どおりにする |
| `isolatedModules` | ファイルごとに変換する道具（バンドラなど）で動かないコードを止める |

## Lint（Oxlint）

違反はすべて止めます。警告のまま残すルールはありません。

| ルール | 見るもの | 理由 |
| --- | --- | --- |
| `correctness` のカテゴリ | 誤りであることがほぼ確かな書き方 | Oxlint の既定 |
| 型を使うルール | 待っていない Promise、場合分けの漏れ | 型の検査だけでは見つからず、動かして初めて分かる誤りになる |
| `no-explicit-any`・`no-non-null-assertion`・`ban-ts-comment` | 型の検査を黙らせる書き方 | 黙らせた所から、型で防げたはずの誤りが入る |
| `strict-boolean-expressions` | 数を真偽として使う条件 | 0 を「無い」と読み違える誤りを止める |
| `max-lines`（300）・`max-lines-per-function`（50）・`complexity`（10） | 大きすぎるファイル・関数、入り組んだ分かれ道 | 読む人も AI も、1 度に追える大きさに保つ |
| `check-presets/no-comments` | コメント | コメントは、コードとずれても検査が通る。名前・型・関数の分け方で伝える |
| `max-depth`（3）・`no-else-return`・`unicorn/no-lonely-if` | 深い入れ子、早く返せば要らない `else` | 入れ子が深いと、どの条件の中にいるかを追えなくなる |
| `no-useless-catch` | 受けた例外をそのまま投げ直すだけの `catch` | 何もしない `try` は、読む所を増やすだけ |
| `import/no-cycle` | import の循環 | 読み込みの順で動きが変わり、分けて直せなくなる |
| `oxc/no-barrel-file` | まとめて出し直すだけのファイル | どこで定義したかが追いにくくなり、要らないものまで読み込む |
| `no-unused-vars` | 使っていない変数・引数 | 消し忘れか、書き間違い |
| `unicorn/no-abusive-eslint-disable` | ルールの名前の無い無効化のコメント | 何を外したのかが分からなくなる |
| テストの中の `only`・`skip`・`fixme`・`todo` | 外したまま残ったテスト | 外したテストが守っていた誤りを見逃す |

- 型を使うルールは、`no-floating-promises`・`no-misused-promises`・`switch-exhaustiveness-check` などです。全部の名前は `oxlint/base.json` にあります。
- テストのファイルでは、大きさの上限と `no-non-null-assertion` を外しています。
- テストの `only`・`skip` は、名前で止めています。Oxlint のテスト用のルールは、Vitest と Jest の書き方だけを見て、`node:test` と Playwright の書き方を見ないためです。`test("…", { skip: true }, …)` の形は見つけられません。
- `no-floating-promises` は、`node:test` の `test`・`describe` などの呼び出しを通します。戻り値の Promise を待たない書き方が、その道具の決まった使い方だからです。
- `react.json` は、フックの決まり（`rules-of-hooks`・`exhaustive-deps`）とアクセシビリティ（`jsx-a11y`）を足します。`next.json` は、Next.js のルールを足します。

### コメントのルール

`check-presets/no-comments` は、自作のルールです。Oxlint の JS プラグインの仕組みで動きます。場所は `oxlint/plugin/index.mjs` です。

残せるコメントは、次の 5 つだけです。

- ライセンスの表示。ファイルの先頭にあり、`license`・`copyright`・`SPDX` のどれかを含むもの。
- `export` の直前の `/** */`。公開するものの約束を書く。
- 型を書く `/** */`。`@type`・`@param`・`@returns`・`@typedef` などを含むもの。JavaScript のファイルで、型の検査に使う。
- URL か Issue の番号（`#123`）を含むコメント。外の決まりで変えられない所の理由を、リンクで示す。
- 道具への指示。`prettier-ignore`・`@ts-expect-error`・`/// <reference` などです。

ルールは、コメントの中身が正しいかを見ません。自分たちのコードの分かりにくさは、コメントで補わず、名前や型を直します。

このルールは pstack の `no-comments` の考え方を、入れ子と `catch` のルールは cursor-team-kit の `deslop` の考え方を写したものです。写したのは、機械で判定できる範囲だけです。

判定できない所は、使う側の `AGENTS.md` の決まりに書きます。信頼できる経路での念のための検査が、その例です。

JS プラグインは、Oxlint でまだアルファ版の仕組みです。Oxlint を新しくするときは、このリポジトリのテスト（`npm test`）で動きを確かめます。

リポジトリだけの決まり（読んでよい場所の制限など）は、使う側の `.oxlintrc.json` に足します。

## 整形（Oxfmt）

整形は Oxfmt の既定のままにします。1 行の幅や引用符を、リポジトリごとに決めません。足しているのは、import の並べ替えだけです。

Markdown は整形しません。文書の形は、[文書向け](../document/README.md)の検査が持ちます。

## 今あるコードに入れるとき

ルールは、今あるコードに合わせて緩めません。今ある違反は、一覧（ベースライン）に載せて据え置き、新しい違反だけを止めます。

| 道具 | 据え置き方 |
| --- | --- |
| Oxlint | `oxlint --suppress-all` で `oxlint-suppressions.json` を作る |
| dependency-cruiser | `depcruise --config .dependency-cruiser.mjs -T baseline -f .dependency-cruiser-known-violations.json <対象>` で一覧を作る。`check-depcruise` は、この一覧があれば、載った違反を数えない |
| tsc・jscpd・textlint・markdownlint | 一覧を持てないので、違反を直してから入れる |

- 一覧のファイルは commit し、`CODEOWNERS` で持ち主の承認を要るようにします。
- 一覧は減らす一方にします。Oxlint は、直した違反が一覧に残ると落ちます。`oxlint --prune-suppressions` で消します。
- 新しい違反を一覧に足す目的で、`--suppress-all` を流し直しません。
- Oxlint の一覧は、ファイルとルールごとの件数で数えます。同じファイルで 1 つ直して 1 つ増やすと、通ってしまいます。
- Oxlint の一覧が効くのは、`error` のルールだけです。
- Oxlint 1.96 では、この 2 つのオプションは `--help` に出ません。

整形は、入れるときに、全体を 1 回で整形します。その commit は、`.git-blame-ignore-revs` に書いて、`git blame` から外します。

## 依存の向き（dependency-cruiser）

共通の決まりは 3 つです。リポジトリの層の決まりは、使う側で足します。

| 決まり | 理由 |
| --- | --- |
| `no-circular` | 循環した依存は、読み込みの順で動きが変わり、分けて直せなくなる |
| `not-to-unresolvable` | 解決できない import は、動かして初めて落ちる |
| `no-test-from-production` | テストのコードを、テスト以外から読まない |

`.dependency-cruiser.mjs`:

```js
import base from "textlint-rule-preset-check-presets/typescript/dependency-cruiser/base.mjs";

export default {
  ...base,
  forbidden: [...base.forbidden],
};
```

TypeScript のファイルは swc で読みます（`parser: "swc"`）。使う側に `dependency-cruiser` と `@swc/core` を入れます。

合否は、`check-depcruise <対象のパス>...` で決めます。結果の数を見て合否を決めるコマンドです。

dependency-cruiser の終了コードは使いません。終了コードは違反の件数そのもので、256 件のときは 0 に戻ります。1 つもファイルを読めなくても通ります。

```json
{
  "lint:arch": "check-depcruise src scripts tests"
}
```

## 重複（jscpd）

重複は 1 つでも止めます。テスト・文書・設定のファイルは見ません。jscpd には設定を読み込む仕組みが無いので、`--config` で場所を渡します。

```json
{
  "lint:dup": "jscpd --config node_modules/textlint-rule-preset-check-presets/typescript/jscpd.json src scripts"
}
```

## テスト（Vitest）

テストの結果が、動かす人や順番で変わらないようにします。

| 設定 | 理由 |
| --- | --- |
| `allowOnly: false` | `only` を残すと、ほかのテストが黙って外れる。CI の外でも止める |
| `retry: 0` | 落ちたテストを流し直して通すと、不安定なテストが隠れる |
| `passWithNoTests: false` | テストを 1 つも見つけられないときに、通さない |
| `restoreMocks`・`unstubEnvs`・`unstubGlobals` | 差し替えた関数・環境変数・グローバルを、テストごとに元へ戻す。前のテストの差し替えに頼るテストを作らせない |

`vitest.config.mjs`:

```js
import { defineConfig, mergeConfig } from "vitest/config";
import base from "textlint-rule-preset-check-presets/typescript/vitest/base.mjs";

export default mergeConfig(
  base,
  defineConfig({
    test: {
      include: ["src/**/*.test.ts"],
    },
  }),
);
```

対象のファイルや、ブラウザの環境などは、使う側で足します。

## 画面のテスト（Playwright）

落ちたテストを流し直して通すことを、止めます。

| 設定 | 理由 |
| --- | --- |
| `forbidOnly: true` | `only` を残すと、ほかのテストが黙って外れる。CI の外でも止める |
| `retries: 0` | 落ちたテストを流し直して通すと、不安定なテストが隠れる |
| `failOnFlakyTests: true` | テストの側で再試行を足しても、2 回め以降に通ったテストを落とす |

`playwright.config.ts`:

```ts
import { defineConfig } from "@playwright/test";
import base from "textlint-rule-preset-check-presets/typescript/playwright/base.mjs";

export default defineConfig({
  ...base,
  testDir: "e2e",
});
```

Playwright には設定を混ぜる関数が無いので、広げて足します。テストの置き場・ブラウザ・起動するサーバーは、使う側で決めます。
