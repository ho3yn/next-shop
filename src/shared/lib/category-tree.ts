export function categoryTree<T extends { id: string; parentId: string | null }>(
  categories: T[],
) {
  const result: { category: T; depth: number }[] = [];
  function visit(parentId: string | null, depth: number) {
    for (const category of categories.filter(
      (item) => item.parentId === parentId,
    )) {
      result.push({ category, depth });
      visit(category.id, depth + 1);
    }
  }
  visit(null, 0);
  return result;
}
export type CategoryNode = {
  id: string;
  name: string;
  parentId: string | null;
};
