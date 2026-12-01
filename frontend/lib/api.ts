export function getResponseError(value: unknown) {
  if (
    typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof value.error === "string"
  ) {
    return value.error;
  }

  return null;
}

export async function readResponseError(response: Response, fallback: string) {
  const data: unknown = await response.json().catch(() => null);
  return getResponseError(data) ?? fallback;
}
