import { describe, it, expect } from 'vitest';
import { TrustScoreEngine, DEFAULT_WEIGHTS } from '../analyzers/trust-score.js';
import type { AllCollectorResults } from '../analyzers/trust-score.js';
import { ConfigSchema } from '../parsers/schema.js';

// The CLI commands (scan, check, compare, fix) build the engine from
// config.weights, while the MCP server, API, badge command and Action call
// `new TrustScoreEngine()`. Both paths must start from the same weights.

function makeResults(opts: { vulns: number; license: 'safe' | 'unknown' }): AllCollectorResults {
  const now = new Date().toISOString();
  return {
    registry: {
      status: 'success',
      data: {
        packageName: 'test-pkg',
        version: '1.0.0',
        description: 'A test package',
        lastPublishDate: now,
        versionCount: 20,
        deprecated: null,
        weeklyDownloads: 50_000,
        license: 'MIT',
        repositoryUrl: 'https://github.com/test/test-pkg',
      },
    },
    github: {
      status: 'success',
      data: {
        owner: 'test',
        repo: 'test-pkg',
        stars: 5000,
        forks: 300,
        openIssues: 10,
        updatedAt: now,
        archived: false,
        defaultBranch: 'main',
        contributorCount: 25,
        recentCommitCount: 40,
        lastCommitDate: now,
        lastCommitSha: 'abc123',
        hasFundingYml: false,
      },
    },
    security: {
      status: 'success',
      data: {
        packageName: 'test-pkg',
        version: '1.0.0',
        totalVulnerabilities: opts.vulns,
        severityCounts: opts.vulns > 0 ? { high: opts.vulns } : {},
        latestVulnDate: opts.vulns > 0 ? now : null,
        averagePatchDays: null,
        vulnerabilities: [],
      },
    },
    funding: {
      status: 'success',
      data: {
        packageName: 'test-pkg',
        hasSponsors: false,
        hasOpenCollective: false,
        hasNpmFunding: false,
        openCollectiveSlug: null,
        openCollectiveBackers: 0,
        estimatedAnnualFunding: 0,
        fundingUrls: [],
      },
    },
    popularity: {
      status: 'success',
      data: {
        packageName: 'test-pkg',
        weeklyDownloads: 1_000_000,
        monthlyDownloads: 4_000_000,
        trend: 'stable',
        dependentCount: 500,
      },
    },
    license: {
      status: 'success',
      data: {
        packageName: 'test-pkg',
        version: '1.0.0',
        raw: opts.license === 'safe' ? 'MIT' : 'SEE LICENSE',
        spdx: opts.license === 'safe' ? 'MIT' : null,
        risk: opts.license,
        osiApproved: opts.license === 'safe',
      },
    },
  };
}

describe('trust-score weights: single source', () => {
  it('config schema defaults equal the engine defaults', () => {
    expect(ConfigSchema.parse({}).weights).toEqual(DEFAULT_WEIGHTS);
  });

  it('a partial weights override keeps the engine defaults for the other keys', () => {
    const { weights } = ConfigSchema.parse({ weights: { license: 0.05 } });
    expect(weights).toEqual(DEFAULT_WEIGHTS);
  });

  it('the CLI path and the default path give the same score', () => {
    const cliEngine = new TrustScoreEngine(ConfigSchema.parse({}).weights);
    const defaultEngine = new TrustScoreEngine();
    for (const vulns of [0, 3]) {
      for (const license of ['safe', 'unknown'] as const) {
        const results = makeResults({ vulns, license });
        expect(cliEngine.calculate(results).trustScore).toBe(
          defaultEngine.calculate(results).trustScore,
        );
      }
    }
  });

  it('the shared defaults cannot be changed at runtime', () => {
    expect(typeof DEFAULT_WEIGHTS).toBe('object');
    expect(Object.isFrozen(DEFAULT_WEIGHTS)).toBe(true);
  });
});
