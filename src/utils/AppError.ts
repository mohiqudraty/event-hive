export type ErrorDetail = { field: string; message: string };

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public errors?: ErrorDetail[] | undefined,
  ) {
    super(message);
  }
}
