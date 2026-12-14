import { http, HttpResponse } from "msw";
import { content } from "./data";
export const handlers = [
  http.get("/api/mock/content", () => HttpResponse.json(content)),
];
