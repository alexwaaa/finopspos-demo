import { defineConfig } from "drizzle-kit";

// Com DATABASE_URL, aplica o esquema no Postgres; sem ela, no PGlite embutido.
export default process.env.DATABASE_URL
  ? defineConfig({
      dialect: "postgresql",
      schema: "./src/lib/db/schema.ts",
      dbCredentials: {
        url: process.env.DATABASE_URL,
      },
    })
  : defineConfig({
      dialect: "postgresql",
      driver: "pglite",
      schema: "./src/lib/db/schema.ts",
      dbCredentials: {
        url: "./data/pglite",
      },
    });
