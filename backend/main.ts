import { handleRequest } from "./router.ts";
import { connectDB } from "./db/client.ts";

const PORT = Number(Deno.env.get("PORT")) || 8000;

try {
    await connectDB();
    console.log(`🚀 Server listening on http://localhost:${PORT}`);
    Deno.serve({ port: PORT }, handleRequest);
} catch (err) {
    console.error("❌ Database connection error:", err);
    Deno.exit(1);
}
