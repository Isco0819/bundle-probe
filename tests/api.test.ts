import { fetchBundleSize } from '../src/api';
import lodashFixture from './fixtures/lodash.json';

const mockFetch = jest.fn();
global.fetch = mockFetch as unknown as typeof fetch;

beforeEach(() => {
  mockFetch.mockClear();
});

describe('fetchBundleSize', () => {
  it('returns parsed bundle size for lodash', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => lodashFixture,
    });

    const result = await fetchBundleSize('lodash');

    expect(result).toEqual({
      name: 'lodash',
      version: '4.17.21',
      size: 72500,
      gzip: 25800,
      hasJsSideEffects: true,
    });
    expect(mockFetch).toHaveBeenCalledWith(
      'https://bundlephobia.com/api/size?package=lodash'
    );
  });

  it('appends version to request URL when provided', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ ...lodashFixture, version: '4.0.0' }),
    });

    const result = await fetchBundleSize('lodash', '4.0.0');

    expect(result.version).toBe('4.0.0');
    expect(mockFetch).toHaveBeenCalledWith(
      'https://bundlephobia.com/api/size?package=lodash%404.0.0'
    );
  });

  it('encodes scoped package names in the URL', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ ...lodashFixture, name: '@babel/core', version: '7.0.0' }),
    });

    await fetchBundleSize('@babel/core');

    expect(mockFetch).toHaveBeenCalledWith(
      'https://bundlephobia.com/api/size?package=%40babel%2Fcore'
    );
  });

  it('throws on non-ok HTTP response', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 404 });

    await expect(fetchBundleSize('nonexistent-xyz-abc')).rejects.toThrow('404');
  });
});
