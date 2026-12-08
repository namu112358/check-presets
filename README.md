# check-presets

TypeScript のコードと、日本語で書く Markdown の文書のための、検査と整形の設定です。複数のリポジトリで同じ設定を使うために、1 か所にまとめています。

## 向け先

| 向け先 | 中身 | 説明 |
| --- | --- | --- |
| 文書 | textlint のプリセット、markdownlint の設定 | [document/README.md](document/README.md) |
| TypeScript | tsconfig の土台、Oxlint の設定、Oxfmt の設定 | [typescript/README.md](typescript/README.md) |

## 中身の一覧

`catalog.json` に、向け先ごとの設定ファイルと役目を並べています。各向け先の README の表は、ここから `npm run catalog` で作ります。表を手で直さず、`catalog.json` を直します。

使う側の文書は、入れたパッケージの `catalog.json` を読んで、置き場の一覧を作れます。読み込む名前は `@namu112358/check-presets/catalog.json` です。

## 考え方

ルールは、あるべき形で決めます。今あるコードや文書に合わせて、緩めません。

- 新しいリポジトリは、ルールをそのまま入れて、違反が 0 の状態で始めます。
- 今あるリポジトリは、今ある違反を一覧（ベースライン）に載せて据え置き、新しい違反だけを止めます。今あるコードのせいで、PR がマージできなくなるのを避けるためです。
  - 一覧は減らす一方にします。違反を直したら一覧からも消し、新しい違反を一覧に足しません。
  - 一覧を持てない道具は、違反を直してから入れます。道具ごとの扱いは、[TypeScript 向けの説明](typescript/README.md#今あるコードに入れるとき)にあります。
- リポジトリだけの決まりは、使う側の設定に足します。ここのルールを切ったり緩めたりする設定は、足しません。

### ルールを足す基準

- 理由を 1 行で言える。
- 道具の既定のルールで足りるなら、自作しない。
- 自作のルールと道具には、止める例と通す例のテストが付いている。

## 入れ方

npm に、次の 2 つのパッケージで出しています。どちらも、本当の名前のまま入れます。

| パッケージ | 中身 |
| --- | --- |
| `@namu112358/check-presets` | textlint のプリセットを除く、すべての設定 |
| `@namu112358/textlint-rule-preset-check-presets` | textlint のプリセット |

```json
{
  "devDependencies": {
    "@namu112358/check-presets": "2.0.0",
    "@namu112358/textlint-rule-preset-check-presets": "2.0.0"
  }
}
```

- textlint のプリセットだけを、別のパッケージにしています。textlint は、スコープを除いた名前が `textlint-rule-preset-` で始まるパッケージを、プリセットとして読むためです。textlint を使わないリポジトリは、入れなくて構いません。
- 2 つのパッケージは、いつも同じ版で出します。版は、1 つに決めて書きます。範囲（`^` など）は使いません。
- 新しい版は、Dependabot の `npm` の更新が PR で出します。変わった中身は、GitHub の Release の説明にあります。
- npm の版には来歴（provenance）が付きます。どの commit とワークフローから作った版かを、npm の画面で確かめられます。

### v1 から上げるとき

v1 は、1 つのパッケージを、別名の `textlint-rule-preset-check-presets` で入れていました。v2 では、次のように替えます。

- `package.json`: 別名の行を消し、上の 2 つのパッケージを入れる。
- 設定のファイル: `textlint-rule-preset-check-presets/` を `@namu112358/check-presets/` に替える。`./node_modules/` から始まるパスも同じ。
- `.textlintrc.json`: `preset-check-presets` を `@namu112358/textlint-rule-preset-check-presets` に替える。
- textlint のルールの名前: 頭が `check-presets/` から `@namu112358/check-presets/` に変わる。文書の中の `textlint-disable` のコメントなどで書いている所を替える。

v1.2.0 までは、npm に出していません。Git のタグで入れている場合も、上と同じに替えます。Git のタグで入れる形は、`github:namu112358/check-presets#v1.2.0` です。

### 版

版は `vX.Y.Z` の形です。PR の題は [Conventional Commits](https://www.conventionalcommits.org/ja/v1.0.0/) の形（`<種類>: <日本語の文>`）で書きます。

main へのマージのたびに、semantic-release が題の頭から次の版を決め、タグと Release を作り、npm に出します。npm へは trusted publishing（GitHub Actions の OIDC）で出すので、npm のトークンは置きません。版を出さない変更（`docs:`・`ci:`・`chore:` など）だけなら、版は上がりません。

| 変更 | 題の頭 | 版 |
| --- | --- | --- |
| 使う側の書き換えが要る（ファイルや名前を消す・変える） | `feat!:`・`fix!:` | メジャー |
| ルールや設定を足す・強める | `feat:` | マイナー |
| それ以外の直し | `fix:` | パッチ |
| 使う側に届かない変更（文書・CI・このリポジトリの道具） | `docs:`・`ci:`・`chore:` など | 上がらない |

ルールを足すと、使う側の CI は落ちることがあります。落ちた所は、直すか、[今ある違反の一覧](typescript/README.md#今あるコードに入れるとき)に載せて据え置きます。

向け先ごとの設定の書き方は、それぞれの説明にあります。

## このリポジトリを直すとき

- `npm ci`: 最初に 1 回。
- `npm run check`: ルールと道具のテストと、このリポジトリ自身への検査（Lint・整形・文書）。PR を出す前に通します。CI も同じものを流します。
- `npm run format`: 整形。

このリポジトリ自身も、集めたルールをそのまま使います。

ルールを足すときは、ルールのファイル・テストの例・向け先の説明の表の 3 つを、同じ PR でそろえます。

### 依存の版の上書き

開発に使う道具の下の依存に脆弱性があり、道具の側がまだ直った版を受けないときは、`package.json` の `overrides` で版を上書きします。使う側には届きません。npm は、入れたパッケージの `overrides` を読まないためです。

| 上書き | 理由 | 消せるとき |
| --- | --- | --- |
| `textlint` の下の `glob` を 14.0.8 に | glob 13 と、その下の minimatch 10 の脆弱性 | `textlint` が glob 14 以降を求めるようになったとき |
| `micromark-extension-math` の下の `katex` を 0.19.1 に | katex 0.18.1 までの脆弱性 | `micromark-extension-math` が katex 0.18.2 以降を求めるようになったとき |

上書きを消せるかは、上の道具（`textlint`・`markdownlint-cli2`）を上げる PR で確かめます。`npm` が中に同梱する依存（`tar` など）は、上書きできません。`npm` の新しい版を待ちます。

## ライセンス

[MIT](LICENSE)
