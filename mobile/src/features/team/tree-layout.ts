import type { Member } from "./api";

export type Node = {
  id: string;
  name: string;
  isLeader: boolean;
  col: number; // ستون
  row: number; // سطح
  childCols: number[];
};

// هر برگ یک ستون می‌گیرد و هر والد بالای اولین فرزندش قرار می‌گیرد،
// پس «من» همیشه در ابتدای صفحه دیده می‌شود
export function layoutTree(rootId: string, members: Member[]) {
  const children = new Map<string, Member[]>();
  members.forEach((m) => children.set(m.sponsorId, [...(children.get(m.sponsorId) ?? []), m]));

  const nodes: Node[] = [];
  let nextCol = 0;
  let rows = 1;

  function place(id: string, name: string, isLeader: boolean, row: number): number {
    rows = Math.max(rows, row + 1);
    const childCols = (children.get(id) ?? []).map((c) => place(c.id, c.fullName, c.isLeader, row + 1));
    const col = childCols.length ? childCols[0] : nextCol++;
    nodes.push({ id, name, isLeader, col, row, childCols });
    return col;
  }

  place(rootId, "من", false, 0);
  return { nodes, cols: nextCol, rows };
}
