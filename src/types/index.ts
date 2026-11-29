export type Nullable<T> = T | null;

export interface ApiError {
  error: { code: string; message: string };
}