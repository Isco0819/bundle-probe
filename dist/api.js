export async function fetchBundleSize(name, version) {
    const pkg = version ? `${name}@${version}` : name;
    const url = `https://bundlephobia.com/api/size?package=${encodeURIComponent(pkg)}`;
    const res = await fetch(url);
    if (!res.ok) {
        throw new Error(`bundlephobia responded ${res.status} for "${pkg}"`);
    }
    const data = (await res.json());
    return {
        name: data.name,
        version: data.version,
        size: data.size,
        gzip: data.gzip,
        hasJsSideEffects: data.hasJsSideEffects,
    };
}
