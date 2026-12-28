import { categoryTree, type CategoryNode } from "@/shared/lib/category-tree";
import { Checkbox, Label, Text } from "../atoms";
export function CategoryCheckboxGroup({
  categories,
  selected = [],
}: {
  categories: CategoryNode[];
  selected?: string[];
}) {
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-bold">دسته‌بندی‌ها (اختیاری)</legend>
      {categoryTree(categories).map(({ category, depth }) => (
        <Label
          key={category.id}
          className="flex items-center gap-2"
          style={{ paddingInlineStart: `${depth * 1.5}rem` }}
        >
          <Checkbox
            name="categories"
            value={category.id}
            defaultChecked={selected.includes(category.id)}
          />
          {depth > 0 && <span aria-hidden="true">↳</span>}
          {category.name}
        </Label>
      ))}
      {categories.length === 0 && <Text>دسته‌ای وجود ندارد.</Text>}
    </fieldset>
  );
}
