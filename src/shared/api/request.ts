export class ApiError extends Error {
  constructor(public status: number) {
    super("Request failed");
  }
}
export async function request<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new ApiError(res.status);
  return res.json() as Promise<T>;
}
