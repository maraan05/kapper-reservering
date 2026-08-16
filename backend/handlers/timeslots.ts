import sql from "mssql";
import { jsonResponse } from "../utils/response.ts";
import {Timeslot, AddTimeslotDto} from "../types/timeslot.ts";


export async function addTimeslot(req: Request): Promise<Response> {
    let body: AddTimeslotDto;

    // 1. Step 1: Parse & Validate JSON
    try {
        body = await req.json();
    } catch {
        return jsonResponse({ error: "Malformed JSON body" }, 400);
    }

    if (!body.startTime || !body.endTime) {
        return jsonResponse(
            { error: "Missing required fields: startTime and endTime" },
            400
        );
    }

    const start = new Date(body.startTime);
    const end = new Date(body.endTime);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return jsonResponse({ error: "Invalid date format" }, 400);
    }

    if (start >= end) {
        return jsonResponse({ error: "startTime must be before endTime" }, 400);
    }

    // 2. Step 2: Database Operation
    try {
        const result = await sql.query`                                                 
          INSERT INTO Timeslots (startTime, endTime)                                    
          OUTPUT INSERTED.timeslotId, INSERTED.startTime, INSERTED.endTime              
          VALUES (${start}, ${end})                                                     
        `;

        return jsonResponse(result.recordset[0], 201);
    } catch (dbError) {
        console.error("Database Error:", dbError);
        return jsonResponse({ error: "Database error occurred" }, 500);
    }
}

// Gets timeslots ONLY from that moment and later
export async function getTimeslots(_req?: Request): Promise<Response> {
    try {
        const now = new Date();

        const result = await sql.query`                                                 
          SELECT timeslotId, startTime, endTime                                         
          FROM Timeslots                                                                
          WHERE startTime >= ${now}                                                     
          ORDER BY startTime ASC                                                        
        `;

        return jsonResponse(result.recordset);
    } catch (error) {
        console.error("Error fetching timeslots:", error);
        return jsonResponse({ error: "Failed to fetch timeslots" }, 500);
    }
}
