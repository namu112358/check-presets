/** export の前ではない説明 */
function double(n: number): number {
  // 2 倍にする
  return n * 2; /* 行末 */
}

// IMPORTANT: 消さない
export const four = double(2);
