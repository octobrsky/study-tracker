import HttpError from "./HttpError.js";

export default function errorHandler(err, _req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let status = 500;
  let message = "Internal server error";
  let details;

  if (err instanceof HttpError) {
    status = err.status;
    message = err.message;
    details = err.details;
  } else if (err && err.name === "ValidationError" && err.errors) {
    status = 400;
    message = "Validation failed";
    details = Object.values(err.errors).map((fieldErr) => ({
      field: fieldErr.path,
      message: fieldErr.message
    }));
  } else if (err && err.name === "CastError") {
    status = 400;
    message = "Invalid id";
  } else if (err && (err.code === 11000 || (err.cause && err.cause.code === 11000))) {
    status = 409;
    message = "Duplicate value";
  } else if (
    err &&
    (err.type === "entity.parse.failed" ||
      (err instanceof SyntaxError && err.status === 400))
  ) {
    status = 400;
    message = "Invalid JSON";
  } else {
    console.error("Unhandled error:", err);
  }

  const payload = {
    error: {
      status,
      message
    }
  };

  if (details !== undefined) {
    payload.error.details = details;
  }

  res.status(status).json(payload);
}
