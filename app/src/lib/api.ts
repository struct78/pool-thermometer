import { env } from "~/env";

const removeTrailingSlash = (value: string) => value.replace(/\/$/, "");

export const apiBaseUrl = removeTrailingSlash(env.NEXT_PUBLIC_API_BASE_URL);
