export type URLInput = string | URL;

/** Creates a fresh URL instance and optionally resolves relative input. */
export function toURL(input: URLInput, base?: URLInput): URL {
  if (input instanceof URL) return new URL(input.href);
  return base === undefined ? new URL(input) : new URL(input, base);
}

/** Resolves a relative reference against a base URL. */
export function resolveURL(base: URLInput, reference: URLInput): URL {
  return reference instanceof URL
    ? new URL(reference.href)
    : new URL(reference, toURL(base));
}

export type URLQueryValue = string | number | boolean | null | undefined;

/** Returns a new URL with query parameters set or removed when nullish. */
export function withURLQuery(
  input: URLInput,
  query: Readonly<Record<string, URLQueryValue | readonly URLQueryValue[]>>,
  base?: URLInput,
): URL {
  const url = toURL(input, base);

  for (const [key, rawValue] of Object.entries(query)) {
    const values = Array.isArray(rawValue) ? rawValue : [rawValue];
    url.searchParams.delete(key);

    for (const value of values) {
      if (value !== null && value !== undefined) {
        url.searchParams.append(key, String(value));
      }
    }
  }

  return url;
}

