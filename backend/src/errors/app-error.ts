/**
 * Error carrying the HTTP status the client should receive.
 *
 * Services throw this for expected failures (not found, invalid transition).
 * The error middleware maps it to a response, so services never touch
 * req/res and stay testable without an HTTP server.
 */
export class AppError extends Error {
  constructor(
    readonly statusCode: number,
    message: string,
  ) {
    super(message)
    this.name = 'AppError'
  }
}
