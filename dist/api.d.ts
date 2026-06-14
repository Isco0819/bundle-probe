export interface PackageSize {
    name: string;
    version: string;
    size: number;
    gzip: number;
    hasJsSideEffects: boolean;
}
export declare function fetchBundleSize(name: string, version?: string): Promise<PackageSize>;
