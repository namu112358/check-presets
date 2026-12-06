/**
 * @typedef {{ totalCruised?: number, error?: number }} Summary
 */

/**
 * dependency-cruiser の結果（json の summary）から合否を決める。終了コードは違反の件数そのもので 256 件で 0 に戻り、1 つも読めなくても通るので使わない。
 * @param {Summary | undefined} summary
 * @returns {{ ok: boolean, message: string }}
 */
export function verdict(summary) {
  const cruised = summary?.totalCruised ?? 0;
  const errors = summary?.error ?? 0;
  if (cruised === 0) {
    return {
      ok: false,
      message:
        "dependency-cruiser が 1 つもファイルを読んでいない。対象のパスと、TypeScript を読む設定（parser）を確かめる。",
    };
  }
  if (errors > 0) {
    return { ok: false, message: `依存の向きの違反が ${errors} 件ある。上の一覧の場所を直す。` };
  }
  return { ok: true, message: `依存の向きの違反なし（${cruised} ファイル）` };
}
