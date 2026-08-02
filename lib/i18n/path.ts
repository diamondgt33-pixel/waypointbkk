export function getByPath(obj: unknown, path: string): string | undefined {
  let node: unknown = obj;
  for (const p of path.split(".")) {
    if (node && typeof node === "object" && p in (node as Record<string, unknown>)) {
      node = (node as Record<string, unknown>)[p];
    } else {
      return undefined;
    }
  }
  return typeof node === "string" ? node : undefined;
}

export function flattenKeys(obj: object, prefix = ""): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "string") out.push(path);
    else if (v && typeof v === "object") out.push(...flattenKeys(v, path));
  }
  return out;
}
