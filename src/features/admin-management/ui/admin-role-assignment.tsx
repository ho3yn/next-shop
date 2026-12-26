"use client";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  accessKeys,
  assignRoles,
  getAssignments,
  getRoles,
  type Role,
} from "@/entities/access-role";
import {
  AsyncState,
  Box,
  Button,
  Checkbox,
  Form,
  Label,
  Text,
} from "@/shared/ui";
export function AdminRoleAssignment({
  currentMobile,
  adminMobile,
}: {
  currentMobile: string;
  adminMobile: string;
}) {
  const roles = useQuery({
    queryKey: accessKeys.roles(currentMobile),
    queryFn: getRoles,
    retry: false,
  });
  const assignments = useQuery({
    queryKey: accessKeys.assignments(currentMobile),
    queryFn: getAssignments,
    retry: false,
  });
  if (roles.isPending || assignments.isPending) return <AsyncState />;
  if (!roles.data || !assignments.data)
    return (
      <AsyncState
        error
        retry={() => {
          void roles.refetch();
          void assignments.refetch();
        }}
      />
    );
  const selected =
    assignments.data.find((a) => a.mobile === adminMobile)?.roleIds ?? [];
  return (
    <Editor
      key={JSON.stringify(selected)}
      currentMobile={currentMobile}
      adminMobile={adminMobile}
      roles={roles.data}
      initial={selected}
    />
  );
}
function Editor({
  currentMobile,
  adminMobile,
  roles,
  initial,
}: {
  currentMobile: string;
  adminMobile: string;
  roles: Role[];
  initial: string[];
}) {
  const [selected, setSelected] = useState(initial);
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: assignRoles,
    onSuccess: () =>
      void client.invalidateQueries({
        queryKey: accessKeys.assignments(currentMobile),
      }),
  });
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    mutation.mutate({ mobile: adminMobile, roleIds: selected });
  }
  return (
    <Form onSubmit={submit} className="mt-4 grid gap-3">
      <Text className="font-bold">نقش‌های ادمین</Text>
      {roles.length === 0 ? (
        <Text className="text-content-muted">ابتدا نقشی بسازید.</Text>
      ) : (
        roles.map((role) => (
          <Label key={role.id} className="flex items-center gap-2">
            <Checkbox
              checked={selected.includes(role.id)}
              onChange={(e) =>
                setSelected(
                  e.target.checked
                    ? [...selected, role.id]
                    : selected.filter((id) => id !== role.id),
                )
              }
            />
            {role.name}
          </Label>
        ))
      )}
      <Box>
        <Button
          type="submit"
          disabled={mutation.isPending || roles.length === 0}
        >
          ذخیره نقش‌ها
        </Button>
      </Box>
      {mutation.isSuccess && <Text role="status">نقش‌ها ذخیره شدند.</Text>}
      {mutation.isError && (
        <Text role="alert" className="text-error">
          ذخیره نقش‌ها ممکن نشد.
        </Text>
      )}
    </Form>
  );
}
