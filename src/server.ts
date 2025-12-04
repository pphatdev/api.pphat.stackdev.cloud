import app from "./app.ts";
import { config } from "../config/env.ts";
import { initDatabase } from "./models/db.ts";

// Initialize database
await initDatabase();

const port = config.server.port;

Deno.serve({
    port,
    onListen: () => {
        console.log(`✅ Server listening on port ${port}`);
        console.log(`\n🌞 API development: [\x1b[35m${'ENV'}\x1b[0m\]`)
        console.log(`🚀 \x1b[30mLocalhost:\x1b[32m http://localhost:${port}\x1b[0m`)
        console.log(`🚀 \x1b[30mLocal Service:\x1b[32m http://127.0.0.1:${port}\x1b[0m`)
    },
}, app.fetch);
