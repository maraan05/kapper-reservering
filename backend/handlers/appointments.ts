import { jsonResponse } from "../utils/response.ts";
import { Appointment, CreateAppointmentDto } from "../types/appointment.ts";

// Mock in-memory storage for demonstration
const appointments: Appointment[] = [
  {
    id: "1",
    customerName: "Andrea",
    service: "Knippen",
    date: "2026-08-20T10:00:00Z",
  },
  {
    id: "2",
    customerName: "Sophie",
    service: "Kleuren",
    date: "2026-08-20T11:30:00Z",
  },
];

export function getAppointments(): Response {
  return jsonResponse(appointments);
}

export async function createAppointment(req: Request): Promise<Response> {
  try {
    const body: CreateAppointmentDto = await req.json();

    if (!body.customerName || !body.service || !body.date) {
      return jsonResponse(
        { error: "Missing required fields: customerName, service, and date are required" },
        400,
      );
    }

    const newAppointment: Appointment = {
      id: crypto.randomUUID(),
      ...body,
    };

    appointments.push(newAppointment);
    return jsonResponse(newAppointment, 201);
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400);
  }
}
