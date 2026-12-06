import { createContext } from "react";
import { asRecord } from "./speaking-feedback";

export const OpenGeminiSettings = createContext<() => void>(() => {});
export const speakingFeedbackUrl = `${import.meta.env.BASE_URL}api/speaking-feedback`;

export async function geminiKeyStatus(
  method: "GET" | "PUT" | "DELETE",
  options: { signal?: AbortSignal; key?: string } = {},
) {
  const response = await fetch(speakingFeedbackUrl, {
    method,
    signal: options.signal,
    headers: method === "PUT" ? { "Content-Type": "application/json" } : undefined,
    body: method === "PUT" ? JSON.stringify({ key: options.key }) : undefined,
  });
  const data = asRecord(await response.json().catch(() => null));
  if (!response.ok || typeof data?.configured !== "boolean") {
    throw new Error(
      typeof data?.error === "string" ? data.error : "Không đọc được cài đặt Gemini. Hãy thử lại.",
    );
  }
  return data.configured;
}
