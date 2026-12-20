import { HttpError } from "../errors.js";

// runs when no route matched (e.g. GET /api/items).
// send a 404 error in the same format as every other error

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: {
      message: `Route not found: ${req.method} ${req.originalUrl}`
    },
  });
}

// this will run any time an error is thrown while handling a request
// turns every kind of error into a json response with the appropriate status code

export function errorHandler(err, req, res, next) {

  // displays error information in the server terminal
  console.error("Server error:", {
    method: req.method,
    route: req.path,
    name: err.name,
    code: err.code
  });

  // errors we tried on purpose
  if (err instanceof HttpError) {
    const error = { message: err.message };

    if (err.fields) error.fields = err.fields;

    return res.status(err.status).json({ error });
  }

  // express.json() throws this when the request body isn't valid json
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      error: { message: "Malformed JSON in request body" }
    });
  }

  // prevents duplicate information in the database
  if (err.code === "P2002") {
    return res.status(409).json({
      error: { message: "This information already exists" }
    });
  }

  // record does not exist in the database
  if (err.code === "P2025") {
    return res.status(404).json({
      error: { message: "Record not found" }
    });
  }

  // logs unexpected errors locally for troubleshooting
  if (process.env.NODE_ENV !== "production") {
    console.error(err);
  }

  // any other type of error is unexpected, so throw a 500 code
  return res.status(500).json({
    error: { message: "Internal server error" }
  });
}
