import { describe, it, expect, afterEach, vi } from 'vitest';
import { loadConfig, resolveEnvReference } from '../cli/config.js';

// Fake values only; no real token is used anywhere in these tests.
const FAKE = 'fake-token-value-7f3a';
const FAKE_FALLBACK = 'fake-fallback-value-19c2';

function clearTokenEnv(): void {
  vi.stubEnv('GITHUB_TOKEN', '');
  vi.stubEnv('DEP_ORACLE_GITHUB_TOKEN', '');
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('resolveEnvReference', () => {
  it('resolves $NAME and ${NAME} from the given environment', () => {
    const env = { DEP_ORACLE_TEST_TOKEN: FAKE };
    expect(resolveEnvReference('$DEP_ORACLE_TEST_TOKEN', env)).toBe(FAKE);
    expect(resolveEnvReference('${DEP_ORACLE_TEST_TOKEN}', env)).toBe(FAKE);
  });

  it('returns undefined when the variable is unset or empty', () => {
    expect(resolveEnvReference('$DEP_ORACLE_UNSET_VAR', {})).toBeUndefined();
    expect(resolveEnvReference('${DEP_ORACLE_EMPTY_VAR}', { DEP_ORACLE_EMPTY_VAR: '' })).toBeUndefined();
  });

  it('leaves literals, malformed references and non-strings unchanged', () => {
    const env = { X: FAKE };
    for (const value of ['literal-token-value', 'abc$X', '$X-suffix', '$1abc', '$', '${}', '${X', '$X}', 'X']) {
      expect(resolveEnvReference(value, env)).toBe(value);
    }
    expect(resolveEnvReference(undefined, env)).toBeUndefined();
    expect(resolveEnvReference(42, env)).toBe(42);
  });
});

describe('loadConfig githubToken', () => {
  it('resolves a $NAME or ${NAME} reference from the environment', async () => {
    clearTokenEnv();
    vi.stubEnv('DEP_ORACLE_TEST_TOKEN', FAKE);
    expect((await loadConfig({ githubToken: '$DEP_ORACLE_TEST_TOKEN' })).githubToken).toBe(FAKE);
    expect((await loadConfig({ githubToken: '${DEP_ORACLE_TEST_TOKEN}' })).githubToken).toBe(FAKE);
  });

  it('falls back to GITHUB_TOKEN, then DEP_ORACLE_GITHUB_TOKEN, when the reference does not resolve', async () => {
    clearTokenEnv();
    vi.stubEnv('DEP_ORACLE_UNSET_VAR', '');
    vi.stubEnv('GITHUB_TOKEN', FAKE_FALLBACK);
    expect((await loadConfig({ githubToken: '$DEP_ORACLE_UNSET_VAR' })).githubToken).toBe(FAKE_FALLBACK);

    vi.stubEnv('GITHUB_TOKEN', '');
    vi.stubEnv('DEP_ORACLE_GITHUB_TOKEN', FAKE);
    expect((await loadConfig({ githubToken: '$DEP_ORACLE_UNSET_VAR' })).githubToken).toBe(FAKE);
  });

  it('drops an unresolved reference when no fallback is set', async () => {
    clearTokenEnv();
    vi.stubEnv('DEP_ORACLE_UNSET_VAR', '');
    expect((await loadConfig({ githubToken: '$DEP_ORACLE_UNSET_VAR' })).githubToken).toBeUndefined();
  });

  it('keeps a literal token unchanged', async () => {
    vi.stubEnv('GITHUB_TOKEN', FAKE_FALLBACK);
    expect((await loadConfig({ githubToken: 'literal-token-value' })).githubToken).toBe('literal-token-value');
  });

  it('never writes the token value to the console, stdout or stderr', async () => {
    clearTokenEnv();
    vi.stubEnv('DEP_ORACLE_TEST_TOKEN', FAKE);
    vi.stubEnv('DEP_ORACLE_UNSET_VAR', '');
    const written: string[] = [];
    const capture = (...args: unknown[]): boolean => {
      written.push(args.map(String).join(' '));
      return true;
    };
    for (const method of ['log', 'info', 'warn', 'error', 'debug'] as const) {
      vi.spyOn(console, method).mockImplementation(capture);
    }
    vi.spyOn(process.stdout, 'write').mockImplementation(capture as typeof process.stdout.write);
    vi.spyOn(process.stderr, 'write').mockImplementation(capture as typeof process.stderr.write);

    await loadConfig({ githubToken: '$DEP_ORACLE_TEST_TOKEN' });
    await loadConfig({ githubToken: '$DEP_ORACLE_UNSET_VAR' });
    vi.restoreAllMocks();

    expect(written.join('\n')).not.toContain(FAKE);
  });

  it('keeps the token value out of validation errors', async () => {
    clearTokenEnv();
    vi.stubEnv('DEP_ORACLE_TEST_TOKEN', FAKE);
    const error = await loadConfig({
      githubToken: '$DEP_ORACLE_TEST_TOKEN',
      concurrency: 0,
    }).then(
      () => undefined,
      (e: unknown) => e,
    );
    expect(error).toBeInstanceOf(Error);
    expect(String((error as Error).message)).not.toContain(FAKE);
    expect(String((error as Error).stack)).not.toContain(FAKE);
  });
});
