"use client";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  accessKeys,
  createRole,
  deleteRole,
  getPermissions,
  getRoles,
  updateRole,
  type Permission,
  type Role,
} from "@/entities/access-role";
import { ApiError } from "@/shared/api";
import {
  AsyncState,
  Box,
  Button,
  Checkbox,
  Form,
  Heading,
  Input,
  Label,
  Text,
} from "@/shared/ui";
export function RoleManagement({ mobile }: { mobile: string }) {
  const client = useQueryClient();
  const permissions = useQuery({
    queryKey: accessKeys.permissions(mobile),
    queryFn: getPermissions,
    retry: false,
  });
  const roles = useQuery({
    queryKey: accessKeys.roles(mobile),
    queryFn: getRoles,
    retry: false,
  });
  const [name, setName] = useState("");
  const [ids, setIds] = useState<string[]>([]);
  const [target, setTarget] = useState<string | null>(null);
  const refresh = () => {
    void client.invalidateQueries({ queryKey: accessKeys.roles(mobile) });
    void client.invalidateQueries({ queryKey: accessKeys.assignments(mobile) });
  };
  const created = useMutation({
    mutationFn: createRole,
    onSuccess: () => {
      setName("");
      setIds([]);
      refresh();
    },
  });
  const removed = useMutation({
    mutationFn: deleteRole,
    onSuccess: () => {
      setTarget(null);
      refresh();
    },
  });
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    created.mutate({ name: name.trim(), permissionIds: ids });
  }
  if (permissions.isPending || roles.isPending) return <AsyncState />;
  if (!permissions.data || !roles.data)
    return (
      <AsyncState
        error
        retry={() => {
          void permissions.refetch();
          void roles.refetch();
        }}
      />
    );
  return (
    <Box className="grid gap-8">
      <Box>
        <Heading level={2} className="text-2xl font-bold">
          نقش‌ها و مجوزها
        </Heading>
        <Text className="mt-3 text-content-muted">
          این نقش‌ها آزمایشی‌اند و فعلاً سطح دسترسی را تغییر نمی‌دهند.
        </Text>
      </Box>
      <section>
        <Heading level={3} className="mb-4 text-xl font-bold">
          مجوزهای تعریف‌شده
        </Heading>
        <ul className="grid gap-2 sm:grid-cols-2">
          {permissions.data.map((p) => (
            <li
              key={p.id}
              className="rounded-card border border-border bg-surface p-4"
            >
              {p.name}{" "}
              <span dir="ltr" className="text-sm text-content-muted">
                ({p.id})
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <Heading level={3} className="mb-4 text-xl font-bold">
          ساخت نقش
        </Heading>
        <Form
          onSubmit={submit}
          className="grid gap-4 rounded-card border border-border bg-surface p-5"
        >
          <Label htmlFor="role-name">نام نقش</Label>
          <Input
            id="role-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            minLength={2}
            maxLength={100}
            required
          />
          <PermissionChoices
            permissions={permissions.data}
            selected={ids}
            onChange={setIds}
          />
          <Button type="submit" disabled={created.isPending}>
            ساخت نقش
          </Button>
          {created.isError && (
            <Text role="alert" className="text-error">
              {created.error instanceof ApiError && created.error.status === 409
                ? "این نام قبلاً ثبت شده است."
                : "ساخت نقش ممکن نشد."}
            </Text>
          )}
        </Form>
      </section>
      <section>
        <Heading level={3} className="mb-4 text-xl font-bold">
          نقش‌ها
        </Heading>
        {roles.data.length === 0 ? (
          <Text>هنوز نقشی تعریف نشده است.</Text>
        ) : (
          <ul className="grid gap-4">
            {roles.data.map((role) => (
              <li
                key={role.id}
                className="rounded-card border border-border bg-surface p-5"
              >
                <RoleEditor
                  key={JSON.stringify(role)}
                  role={role}
                  permissions={permissions.data}
                  refresh={refresh}
                />
                {target === role.id ? (
                  <Box className="mt-4 flex gap-2">
                    <Button
                      disabled={removed.isPending}
                      onClick={() => removed.mutate(role.id)}
                    >
                      تأیید حذف نقش
                    </Button>
                    <Button variant="ghost" onClick={() => setTarget(null)}>
                      انصراف
                    </Button>
                  </Box>
                ) : (
                  <Button
                    variant="ghost"
                    className="mt-4"
                    onClick={() => {
                      removed.reset();
                      setTarget(role.id);
                    }}
                  >
                    حذف نقش
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
        {removed.isError && (
          <Text role="alert" className="text-error">
            حذف نقش ممکن نشد.
          </Text>
        )}
      </section>
    </Box>
  );
}
function PermissionChoices({
  permissions,
  selected,
  onChange,
}: {
  permissions: Permission[];
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-3 text-sm font-bold">مجوزها</legend>
      {permissions.map((p) => (
        <Label key={p.id} className="flex items-center gap-2">
          <Checkbox
            checked={selected.includes(p.id)}
            onChange={(e) =>
              onChange(
                e.target.checked
                  ? [...selected, p.id]
                  : selected.filter((id) => id !== p.id),
              )
            }
          />
          {p.name}
        </Label>
      ))}
    </fieldset>
  );
}
function RoleEditor({
  role,
  permissions,
  refresh,
}: {
  role: Role;
  permissions: Permission[];
  refresh: () => void;
}) {
  const [selected, setSelected] = useState(role.permissionIds);
  const mutation = useMutation({ mutationFn: updateRole, onSuccess: refresh });
  return (
    <Box>
      <Heading level={3} className="mb-4 font-bold">
        {role.name}
      </Heading>
      <PermissionChoices
        permissions={permissions}
        selected={selected}
        onChange={setSelected}
      />
      <Button
        className="mt-4"
        disabled={mutation.isPending}
        onClick={() =>
          mutation.mutate({ id: role.id, permissionIds: selected })
        }
      >
        ذخیره مجوزها
      </Button>
      {mutation.isSuccess && <Text role="status">ذخیره شد.</Text>}
      {mutation.isError && (
        <Text role="alert" className="text-error">
          ذخیره ممکن نشد.
        </Text>
      )}
    </Box>
  );
}
