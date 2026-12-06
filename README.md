# check-presets

TypeScript のコードと、日本語で書く Markdown の文書のための、検査と整形の設定です。複数のリポジトリで同じ設定を使うために、1 か所にまとめています。

## 向け先

| 向け先 | 中身 | 説明 |
| --- | --- | --- |
| 文書 | textlint のプリセット、markdownlint の設定 | [document/README.md](document/README.md) |
| TypeScript | tsconfig の土台、Oxlint の設定、Oxfmt の設定 | [typescript/README.md](typescript/README.md) |

## 中身の一覧

`catalog.json` に、向け先ごとの設定ファイルと役目を並べています。各向け先の README の表は、ここから `npm run catalog` で作ります。表を手で直さず、`catalog.json` を直します。

使う側の文書は、入れたパッケージの `catalog.json` を読んで、置き場の一覧を作れます。読み込む名前は `textlint-rule-preset-check-presets/catalog.json` です。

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

npm には公開していません。Git のタグで版を指定して入れます。

```json
{
  "devDependencies": {
    "textlint-rule-preset-check-presets": "github:namu112358/check-presets#v1.0.0"
  }
}
```

- 左の名前は、この形のままにします。textlint は、名前が `textlint-rule-preset-` で始まるパッケージをプリセットとして読むためです。
- 右は、版のタグで指定します。入る commit は lockfile が記録するので、`--frozen-lockfile` で入れる限り、タグを付け替えられても中身は変わりません。
- 新しい版は、Dependabot の `npm` の更新が PR で出します。変わった中身は、GitHub の Release の説明にあります。

### 版

版は `vX.Y.Z` の形です。PR の題は [Conventional Commits](https://www.conventionalcommits.org/ja/v1.0.0/) の形（`<種類>: <日本語の文>`）で書きます。

main へのマージのたびに、semantic-release が題の頭から次の版を決め、タグと Release を作ります。版を出さない変更（`docs:`・`ci:`・`chore:` など）だけなら、版は上がりません。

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

## ライセンス

[MIT](LICENSE)
