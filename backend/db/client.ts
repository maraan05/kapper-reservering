// backend/db/client.ts
import sql from "mssql";

const config: sql.config = {
    server: Deno.env.get("DB_SERVER") || "127.0.0.1", // <-- Fallback ensures it's always a string
    port: Number(Deno.env.get("DB_PORT")) || 1433,
    user: Deno.env.get("DB_USER") || "sa",
    password: Deno.env.get("DB_PASSWORD") || "KapperAndrea123!",
    database: Deno.env.get("DB_NAME") || "KappersAfspraakDB",
    options: {
        trustServerCertificate: true,
    },
};

export async function connectDB() {
    await sql.connect(config);
    console.log(" Connected to MS SQL Server");
}