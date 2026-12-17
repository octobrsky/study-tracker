const REQUIRED_VARS = ["MONGODB_URI"];

const missing = REQUIRED_VARS.filter((name) => {
  const val = process.env[name];
  return typeof val !== "string" || val.trim().length === 0;
});

if (missing.length > 0) {
  console.error(
    `Configuration error: missing required environment variable(s): ${missing.join(", ")}`
  );
  process.exit(1);
}

const parsedPort =
  process.env.PORT !== undefined && process.env.PORT.trim() !== ""
    ? Number(process.env.PORT)
    : 3000;

if (!Number.isInteger(parsedPort) || parsedPort <= 0 || parsedPort > 65535) {
  console.error(
    `Configuration error: PORT must be a valid integer between 1 and 65535, received "${process.env.PORT}"`
  );
  process.exit(1);
}

const config = Object.freeze({
  port: parsedPort,
  nodeEnv:
    process.env.NODE_ENV && process.env.NODE_ENV.trim().length > 0
      ? process.env.NODE_ENV.trim()
      : "development",
  mongodbUri: process.env.MONGODB_URI.trim()
});

export default config;
