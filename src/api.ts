export interface PackageSize {
  name: string;
  version: string;
  size: number;
  gzip: number;
  hasJsSideEffects: boolean;
}

export async function fetchBundleSize(
  name: string,
  version?: string
): Promise<PackageSize> {
  const pkg = version ? `${name}@${version}` : name;
  const url = `https://bundlephobia.com/api/size?package=${encodeURIComponent(pkg)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`bundlephobia responded ${res.status} for "${pkg}"`);
  }
  const data = (await res.json()) as Record<string, unknown>;
  return {
    name: data.name as string,
    version: data.version as string,
    size: data.size as number,
    gzip: data.gzip as number,
    hasJsSideEffects: data.hasJsSideEffects as boolean,
  };
}
