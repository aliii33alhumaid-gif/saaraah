export type Preset = {
  id: string;
  label: string;
  vars: 2 | 3;
  rows: number[][];
};

export const PRESETS_2: Preset[] = [
  { id: "cross", label: "متقاطعان", vars: 2, rows: [[2, 3, 7], [1, -1, 1]] },
  { id: "parallel", label: "متوازيان", vars: 2, rows: [[1, 1, 2], [2, 2, 6]] },
  { id: "coincident", label: "منطبقان", vars: 2, rows: [[1, 1, 2], [2, 2, 4]] },
  { id: "fraction", label: "حل كسري", vars: 2, rows: [[2, 3, 8], [3, -2, 1]] },
  { id: "vertical", label: "مستقيم رأسي", vars: 2, rows: [[1, 0, 3], [2, 1, 7]] },
];

export const PRESETS_3: Preset[] = [
  { id: "unique3", label: "حل وحيد", vars: 3, rows: [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]] },
  { id: "none3", label: "غير متّسق", vars: 3, rows: [[1, 1, 1, 1], [1, 1, 1, 2], [1, 1, 1, 3]] },
  { id: "infinite3", label: "لا نهائي", vars: 3, rows: [[1, 1, 1, 3], [2, 2, 2, 6], [3, 3, 3, 9]] },
];

export const DEFAULT_ROWS_2 = [
  ["2", "3", "7"],
  ["1", "-1", "1"],
];

export const DEFAULT_ROWS_3 = [
  ["1", "1", "1", "6"],
  ["2", "-1", "1", "3"],
  ["1", "2", "-1", "2"],
];
