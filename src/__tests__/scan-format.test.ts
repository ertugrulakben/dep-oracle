import { describe, it, expect, afterEach, vi } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { formatOutput, parseScanFormat, runScan, SCAN_FORMATS } from '../cli/commands/scan.js';
import { SarifReporter, toArtifactUri } from '../reporters/sarif.js';
import { createDependencyTree } from '../parsers/schema.js';
import type { ScanResult, TrustReport } from '../parsers/schema.js';

function makeReport(name: string, trustScore: number, extra: Partial<TrustReport> = {}): TrustReport {
  return {
    package: name,
    version: '1.0.0',
    trustScore,
    metrics: { security: 50, maintainer: 50, activity: 50, popularity: 50, funding: 50, license: 50 },
    isZombie: false,
    blastRadius: 0,
    alternatives: [],
    trend: 'stable',
    typosquatRisk: 0,
    ...extra,
  };
}

function makeResult(manifest: string, reports: TrustReport[]): ScanResult {
  return {
    tree: createDependencyTree('fixture-project', manifest),
    reports,
    overallScore: 50,
    summary: 'fixture summary',
  };
}

interface SarifDoc {
  version: string;
  runs: Array<{
    tool: { driver: { name: string; rules: Array<{ id: string }> } };
    results: Array<{
      ruleId: string;
      level: string;
      properties?: { package?: string };
      locations: Array<{ physicalLocation: { artifactLocation: { uri: string }; region?: { startLine: number } } }>;
    }>;
  }>;
}

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'dep-oracle-format-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  vi.restoreAllMocks();
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('scan --format sarif', () => {
  it('produces a SARIF 2.1.0 log with the dep-oracle rules', () => {
    const output = formatOutput(makeResult(join(process.cwd(), 'package.json'), []), 'sarif', 50);
    const sarif = JSON.parse(output) as SarifDoc;
    expect(sarif.version).toBe('2.1.0');
    expect(sarif.runs[0].tool.driver.name).toBe('dep-oracle');
    expect(sarif.runs[0].tool.driver.rules.map((r) => r.id)).toEqual([
      'dep-oracle/low-trust-score',
      'dep-oracle/zombie-dependency',
      'dep-oracle/typosquat-risk',
    ]);
    expect(sarif.runs[0].results).toEqual([]);
  });

  it('reports low trust, zombie and typosquat findings at their levels', () => {
    const reports = [
      makeReport('low-pkg', 40),
      makeReport('mid-pkg', 60),
      makeReport('safe-pkg', 85),
      makeReport('zombie-pkg', 90, { isZombie: true }),
      makeReport('typo-pkg', 90, { typosquatRisk: 0.9 }),
    ];
    const sarif = JSON.parse(
      formatOutput(makeResult(join(process.cwd(), 'package.json'), reports), 'sarif', 50),
    ) as SarifDoc;
    const found = sarif.runs[0].results.map((r) => `${r.ruleId}|${r.level}|${r.properties?.package}`);
    expect(found).toEqual([
      'dep-oracle/low-trust-score|error|low-pkg',
      'dep-oracle/low-trust-score|warning|mid-pkg',
      'dep-oracle/zombie-dependency|warning|zombie-pkg',
      'dep-oracle/typosquat-risk|error|typo-pkg',
    ]);
  });

  it('writes the manifest location relative to the base directory', () => {
    const base = join(tmpdir(), 'dep-oracle-base');
    expect(toArtifactUri(join(base, 'package.json'), base)).toBe('package.json');
    expect(toArtifactUri(join(base, 'packages', 'app', 'package.json'), base)).toBe('packages/app/package.json');
    expect(toArtifactUri(join(tmpdir(), 'elsewhere', 'package.json'), base)).toMatch(/^file:\/\//);
    expect(toArtifactUri('package.json', base)).toBe('package.json');

    const sarif = JSON.parse(
      new SarifReporter({ baseDir: base }).report(makeResult(join(base, 'packages', 'app', 'package.json'), [makeReport('low-pkg', 40)])),
    ) as SarifDoc;
    expect(sarif.runs[0].results[0].locations[0].physicalLocation.artifactLocation.uri).toBe('packages/app/package.json');
  });

  it('points each finding at the line of its package in the manifest', () => {
    const dir = makeTempDir();
    const pkgJson = join(dir, 'package.json');
    writeFileSync(
      pkgJson,
      ['{', '  "name": "fixture",', '  "dependencies": {', '    "lodash": "^4.17.21",', '    "@scope/pkg": "1.0.0"', '  }', '}', ''].join('\n'),
    );
    const reqTxt = join(dir, 'requirements.txt');
    writeFileSync(reqTxt, ['# pinned', 'requests==2.31.0', 'Flask>=3.0', ''].join('\r\n'));

    const lineOf = (manifest: string, name: string): number | undefined => {
      const sarif = JSON.parse(
        new SarifReporter({ baseDir: dir }).report(makeResult(manifest, [makeReport(name, 40)])),
      ) as SarifDoc;
      return sarif.runs[0].results[0].locations[0].physicalLocation.region?.startLine;
    };

    expect(lineOf(pkgJson, 'lodash')).toBe(4);
    expect(lineOf(pkgJson, '@scope/pkg')).toBe(5);
    expect(lineOf(pkgJson, 'fixture')).toBe(1);
    expect(lineOf(pkgJson, 'not-listed')).toBe(1);
    expect(lineOf(reqTxt, 'requests')).toBe(2);
    expect(lineOf(reqTxt, 'flask')).toBe(3);
    expect(lineOf(join(dir, 'missing.json'), 'lodash')).toBe(1);
  });
});

describe('scan --format html', () => {
  it('produces a self-contained HTML report with escaped package names', () => {
    const output = formatOutput(
      makeResult(join(process.cwd(), 'package.json'), [makeReport('<script>alert(1)</script>', 40)]),
      'html',
      50,
    );
    expect(output.startsWith('<!DOCTYPE html>')).toBe(true);
    expect(output).not.toContain('<script>alert(1)</script>');
    expect(output).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });
});

describe('scan --format json and table', () => {
  it('keeps the JSON and table output unchanged', () => {
    const result = makeResult(join(process.cwd(), 'package.json'), [makeReport('low-pkg', 40)]);
    const json = JSON.parse(formatOutput(result, 'json', 50)) as { reports: TrustReport[]; tree: { nodes: object } };
    expect(json.reports[0].package).toBe('low-pkg');
    expect(json.tree.nodes).toEqual({});
    expect(formatOutput(result, 'table', 50)).toContain('dep-oracle scan results');
  });
});

describe('scan format validation', () => {
  it('accepts the four formats in any case and nothing else', () => {
    expect([...SCAN_FORMATS]).toEqual(['table', 'json', 'html', 'sarif']);
    expect(parseScanFormat('SARIF')).toBe('sarif');
    expect(parseScanFormat('html')).toBe('html');
    expect(parseScanFormat('xml')).toBeUndefined();
    expect(parseScanFormat('')).toBeUndefined();
  });

  it('rejects an unknown format with exit code 4 before any network request', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('network disabled in tests'));
    const errors: string[] = [];
    vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
      errors.push(args.map(String).join(' '));
    });

    const code = await runScan({ dir: makeTempDir(), format: 'xml', minScore: '50' });

    expect(code).toBe(4);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(errors.join('\n')).toContain('table, json, html, sarif');
  });

  it('emits a valid empty SARIF log for a project without dependencies', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('network disabled in tests'));
    const dir = makeTempDir();
    mkdirSync(join(dir, 'src'));
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'empty-fixture', version: '1.0.0' }));
    const printed: string[] = [];
    vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
      printed.push(args.map(String).join(' '));
    });
    vi.spyOn(process.stderr, 'write').mockImplementation(() => true);

    const code = await runScan({ dir, format: 'sarif', minScore: '50' });

    expect(code).toBe(0);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(printed).toHaveLength(1);
    const sarif = JSON.parse(printed[0]) as SarifDoc;
    expect(sarif.version).toBe('2.1.0');
    expect(sarif.runs[0].results).toEqual([]);
  });
});
