export function unwrapPayload<T>(payload: unknown): T {
  if (
    payload &&
    typeof payload === 'object' &&
    'data' in payload &&
    Array.isArray((payload as { data?: unknown }).data)
  ) {
    return (payload as { data: T }).data;
  }

  if (
    payload &&
    typeof payload === 'object' &&
    'data' in payload &&
    !Array.isArray((payload as { data?: unknown }).data)
  ) {
    return (payload as { data: T }).data;
  }

  return payload as T;
}
