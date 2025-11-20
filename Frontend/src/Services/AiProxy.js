import axios from "axios";
import { VITE_APP_URL } from "@/config/config";

const API = axios.create({
  baseURL: VITE_APP_URL + "api/",
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

export async function generateText(prompt, opts = {}) {
  const resp = await API.post("genai/generate", { prompt, ...opts });
  return resp.data;
}

export async function generateTextSdk(prompt, opts = {}) {
  const resp = await API.post("genai/generateSdk", { prompt, ...opts });
  return resp.data;
}
