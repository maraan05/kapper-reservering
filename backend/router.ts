import { emptyResponse, jsonResponse } from "./utils/response.ts";
import { handleHealthCheck } from "./handlers/health.ts";
import {
  createAppointment,
  getAppointments,
} from "./handlers/appointments.ts";
import {
  getTimeslots,
  addTimeslot,
} from "./handlers/timeslots.ts";

export async function handleRequest(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const { pathname } = url;
  const method = req.method;

  // Handle CORS preflight
  if (method === "OPTIONS") {
    return emptyResponse(204);
  }

  // Health check
  if ((pathname === "/" || pathname === "/api/health") && method === "GET") {
    return handleHealthCheck();
  }

   /*
      TIMESLOTS
   */
  if (pathname === "/api/timeslots" && method === "GET") {
    return getTimeslots();
  }

  if (pathname === "/api/timeslots" && method === "POST") {
    return await addTimeslot(req);
  }


  // 404 Fallback
  return jsonResponse(
    { error: "Route not found", path: pathname, method },
    404,
  );
}
