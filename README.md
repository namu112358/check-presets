# check-presets

TypeScript のコードと、日本語で書く Markdown の文書のための、検査と整形の設定です。複数のリポジトリで同じ設定を使うために、1 か所にまとめています。

## 向け先

| 向け先 | 中身 | 説明 |
| --- | --- | --- |
| 文書 | textlint のプリセット、markdownlint の設定 | [document/README.md](document/README.md) |
| TypeScript | tsconfig の土台、Oxlint の設定、Oxfmt の設定 | [typescript/README.md](typescript/README.md) |

## 考え方

ルールは、あるべき形で決めます。今あるコードや文書に合わせて、緩めません。

- 新しいリポジトリは、ルールをそのまま入れて、違反が 0 の状態で始めます。
- 今あるリポジトリは、違反を直してから入れます。ここには、違反を据え置く仕組みを置きません。
- リポジトリだけの決まりは、使う側の設定に足します。ここのルールを切ったり緩めたりする設定は、足しません。

### ルールを足す基準

- 理由を 1 行で言える。
- 道具の既定のルールで足りるなら、自作しない。
- 自作のルールと道具には、止める例と通す例のテストが付いている。

## 入れ方

npm には公開していません。Git の commit を指定して入れます。

```json
{
  "devDependencies": {
    "textlint-rule-preset-development-rule": "github:namu112358/check-presets#<commit の SHA>"
  }
}
```

- 左の名前は、この形のままにします。textlint は、名前が `textlint-rule-preset-` で始まるパッケージをプリセットとして読むためです。
- 右は、タグではなく commit の SHA で固定します。タグは後から付け替えられるためです。
- 新しいルールを取り込むときは、SHA を書き換えて、検査を流します。Dependabot の `npm` の更新でも上がります。

向け先ごとの設定の書き方は、それぞれの説明にあります。

## このリポジトリを直すとき

- `npm ci`: 最初に 1 回。
- `npm run check`: ルールと道具のテストと、このリポジトリ自身への検査（Lint・整形・文書）。PR を出す前に通します。CI も同じものを流します。
- `npm run format`: 整形。

このリポジトリ自身も、集めたルールをそのまま使います。

ルールを足すときは、ルールのファイル・テストの例・向け先の説明の表の 3 つを、同じ PR でそろえます。

## ライセンス

[MIT](LICENSE)
