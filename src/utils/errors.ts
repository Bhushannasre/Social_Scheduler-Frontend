import axios from "axios";

// Best human-readable message from an API / network / unknown error
export function getErrorMessage(error: unknown, fallback = "Something went wrong"): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; error?: string } | string | undefined;
    if (typeof data === "string" && data) return data;
    if (data && typeof data === "object") {
      return data.message || data.error || error.message || fallback;
    }
    return error.message || fallback;
  }
  if (error instanceof Error) return error.message || fallback;
  return fallback;
}
