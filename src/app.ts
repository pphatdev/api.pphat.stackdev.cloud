import { Hono } from "hono";
import { logger } from "hono/logger";
import { cors } from "hono/cors";
import { userRoutes } from "./routes/user.route.ts";
import { authRoutes } from "./routes/auth.route.ts";

const app = new Hono();

app.use(logger());
app.use(cors());

app.get("/health", (c) => c.json({ status: "ok", timestamp: new Date().toISOString() }));

app.route("/api/auth", authRoutes);
app.route("/api/users", userRoutes);


app.onError((err, c) => {
    console.error(err);
    return c.json({ error: "Internal Server Error" }, 500);
});


app.notFound((c) => {
    return c.json({ error: "Route not found" }, 404);
});

export default app;