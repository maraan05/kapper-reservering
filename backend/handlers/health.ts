import { jsonResponse } from "../utils/response.ts";

export function handleHealthCheck(): Response {
  return jsonResponse({
    status: "ok",
    service: "kapper-reservering-api",
    timestamp: new Date().toISOString(),
  });
}
