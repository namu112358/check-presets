const DIRECTIVE =
  /^\s*(?:prettier-ignore|oxfmt-ignore|@ts-expect-error|@ts-check|eslint-|oxlint-|\/\s*<reference\s)/;
const LINK = /https?:\/\/\S+|(?:^|[\s(（])#\d+/;
const LICENSE = /license|copyright|spdx/i;

const TYPE_TAG =
  /@(?:type|typedef|param|returns?|satisfies|import|template|callback|overload|this|throws)\b/;

const isTypeAnnotation = (comment) =>
  comment.type === "Block" && comment.value.startsWith("*") && TYPE_TAG.test(comment.value);

const isDocOfExport = (comment, text) =>
  comment.type === "Block" &&
  comment.value.startsWith("*") &&
  /^\s*export\b/.test(text.slice(comment.range[1]));

const isLicenseHeader = (comment, text) =>
  LICENSE.test(comment.value) && text.slice(0, comment.range[0]).trim() === "";

const noComments = {
  meta: {
    type: "suggestion",
    schema: [],
    messages: {
      found:
        "コメントは書かない。名前・型・関数の分け方で伝える。残せるのは、ライセンスの表示、export に付ける /** */ の説明、型を書く /** */、URL か Issue の番号のあるコメント、道具への指示だけ。",
    },
  },
  create(context) {
    const { sourceCode } = context;
    return {
      Program() {
        const text = sourceCode.getText();
        for (const comment of sourceCode.getAllComments()) {
          if (comment.type === "Shebang") continue;
          if (DIRECTIVE.test(comment.value)) continue;
          if (LINK.test(comment.value)) continue;
          if (isLicenseHeader(comment, text)) continue;
          if (isTypeAnnotation(comment)) continue;
          if (isDocOfExport(comment, text)) continue;
          context.report({ loc: comment.loc, messageId: "found" });
        }
      },
    };
  },
};

export default { meta: { name: "development-rule" }, rules: { "no-comments": noComments } };
