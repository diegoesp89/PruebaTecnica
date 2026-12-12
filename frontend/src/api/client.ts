// The only place that knows the API base URL and the HTTP format
export async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });

  const body = await response.json();

  if (!response.ok) {
    throw new Error([body.message].flat().join(', ') || response.statusText);
  }

  return body;
}
