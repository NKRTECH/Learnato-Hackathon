import { AxiosError } from "axios";

export const getErrorMessage = (error: unknown, fallback = "Something went wrong") => {
  if (!error) return fallback;

  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (error instanceof AxiosError) {
    const data = error.response?.data as { message?: string; error?: string } | undefined;
    if (typeof data?.message === "string" && data.message.trim()) {
      return data.message;
    }
    if (typeof data?.error === "string" && data.error.trim()) {
      return data.error;
    }
  }

  return fallback;
};
