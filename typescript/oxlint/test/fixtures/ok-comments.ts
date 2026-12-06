// Copyright 2026 Example. SPDX-License-Identifier: MIT

/** 公開する関数の約束: 負の数は受け取らない。 */
export function half(n: number): number {
  // https://example.com/spec の決まりで、切り捨てる
  return Math.floor(n / 2);
}

// prettier-ignore
export const table = [1, 2,
  3, 4];

// 順番を変えない。理由は #12
export const order = [half(2), half(4)];
