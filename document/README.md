# 文書向け

日本語で書く Markdown の文書のための検査です。

<!-- catalog:start -->

| もの | 場所 | 役目 |
| --- | --- | --- |
| textlint のプリセット | `@namu112358/textlint-rule-preset-check-presets` のパッケージ | 書き方の検査 |
| markdownlint の設定 | `markdownlint.json` | Markdown の形の検査 |

<!-- catalog:end -->

## 使い方

入れ方は[トップの説明](../README.md#入れ方)にあります。入れたあと、次の 2 つの設定を置きます。

`.textlintrc.json`:

```json
{
  "rules": {
    "@namu112358/textlint-rule-preset-check-presets": true
  }
}
```

`.markdownlint-cli2.jsonc`:

```json
{
  "config": { "extends": "./node_modules/@namu112358/check-presets/document/markdownlint.json" }
}
```

`package.json` の `scripts`:

```json
{
  "lint": "textlint \"docs/**/*.md\"",
  "lint:md": "markdownlint-cli2 \"docs/**/*.md\""
}
```

ルールの設定は、プリセットの中のルールの名前で書けば、リポジトリごとに変えられます。ただし、今ある文書に合わせてルールを緩めることはしません。

```json
{
  "rules": {
    "@namu112358/textlint-rule-preset-check-presets": {
      "paragraph-sentences": { "severity": "error", "max": 4 }
    }
  }
}
```

## textlint のルール

土台は [textlint-rule-preset-ja-technical-writing](https://github.com/textlint-ja/textlint-rule-preset-ja-technical-writing) です。下の表に無いルールは、そのプリセットの既定のまま、止めるルールとして働きます。

種類は、textlint をそのまま流したときの扱いです。止めるルールは、違反が 1 つでもあると失敗になります。知らせるルールは、表示だけで、失敗になりません。

知らせるルールにしているのは、直すのに文の書き直しが要るものです。

| ルール | 種類 | 見るもの | 理由 |
| --- | --- | --- | --- |
| `no-mix-dearu-desumasu` | 止める | 本文の「です・ます」と「だ・である」の混ざり | 文の調子が途中で変わると、読みにくい |
| `ja-no-successive-word` | 止める | 同じ語の続き | 書き間違いのことが多い |
| `ja-space-between-half-and-full-width` | 止める | 全角と半角の間の空白の抜け | 空白の有無がページごとに違うと、検索で見つからない |
| `paragraph-sentences` | 止める | 4 文以上の段落 | 長い段落は、言いたいことが 2 つ以上入っていることが多い |
| `no-ai-tells` | 止める | ダッシュでつないだ文、飾りの絵文字、曲がった引用符、あいさつの決まり文句 | AI が書いた文に多い形で、中身を足さずに文を長くする |
| `sentence-length` | 知らせる | 100 字を超える文 | 長い文は、主語と述語が離れる |
| `max-ten`・`max-comma` | 知らせる | 1 文に 4 つ以上の読点・カンマ | 読点の多い文は、分けられることが多い |
| `no-doubled-joshi` | 知らせる | 1 文の中の同じ助詞の重なり | 文のかかり方が分かりにくくなる |
| `no-double-negative-ja` | 知らせる | 二重否定 | 肯定で書いたほうが読み違えない |
| `no-doubled-conjunction` | 知らせる | 同じ接続詞の続き | 文のつながりが単調になる |
| `no-doubled-conjunctive-particle-ga` | 知らせる | 1 文の中の、逆接の「が」の重なり | 文の向きが 2 回変わると、結論が分からない |
| `ja-no-weak-phrase` | 知らせる | `かもしれない`・`と思います` | 文書には、確かめたことを言い切って書く |
| `ja-no-mixed-period` | 知らせる | 「。」で終わらない文 | 文の終わりをそろえる |
| `paren-length` | 知らせる | 30 字を超える（）の中 | 長い補足は、別の文にしたほうが読みやすい |

`paragraph-sentences`・`paren-length`・`no-ai-tells` は、このリポジトリで持つ自作のルールです。`ja-space-between-half-and-full-width` は、[同じ名前のパッケージ](https://github.com/textlint-ja/textlint-rule-preset-JTF-style)のルールです。

### 自作のルールの数え方

- `paragraph-sentences`: 文は、句点・感嘆符・疑問符で数えます。かっこの中の句点は数えません。
  - 箇条書きの中の段落も見ます。表とコードブロックは見ません。
- `paren-length`: 全角の（）の中の字を数えます。入れ子のときは、外側だけで数えます。リンクは文だけを数え、インラインのコードの記号は数えません。
- `no-ai-tells`: 見るのは、次の 4 つです。インラインのコードとコードブロックは見ません。
  - ダッシュ（`—`・`–`・`―`）
  - 絵文字。`©` や `™` のように、文字として出る記号は通します。
  - 曲がった引用符（`“`・`”`・`‘`・`’`）
  - あいさつや呼びかけの決まり文句。語の一覧は `textlint/rules/no-ai-tells.js` にあります。

`no-ai-tells` は、pstack の `unslop` の項目から、機械で判定できるものを写したルールです。言い回しの項目は、土台のプリセットのルールが受け持ちます。`ja-no-weak-phrase` や `sentence-length` です。

### 使わないルール

土台のプリセットのうち、次の 2 つだけを切ってあります。どちらも、正しい文で当たるためです。

- `max-kanji-continuous-len`: 固有名詞で当たる。
- `no-unmatched-pair`: URL で当たる。

### 見ない範囲

自作の 3 つのルールは、次の指定で、見ない範囲を決められます。frontmatter とコードブロックは、いつも見ません。

| 指定 | 中身 | 例 |
| --- | --- | --- |
| `skipSections` | 見ない節の見出し。その見出しから、同じ段か上の段の次の見出しまで | `["経緯"]` |
| `skipBlocks` | 見ない範囲の正規表現 | `["<!-- generated:begin -->[\\s\\S]*?<!-- generated:end -->"]` |
| `skipFiles` | 見ないファイル。パスの一部で書く | `["CHANGELOG"]` |

## 今ある文書に入れるとき

ルールは、今ある文書に合わせて緩めません。止めるルールの違反を直してから、CI に入れます。知らせるルールの違反は、CI を止めないので、触った所から減らします。
