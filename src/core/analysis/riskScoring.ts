interface RiskScore {
  score: number; // 0-10
  confidence: number; // 0-1
  blastRadius: 'Low' | 'Medium' | 'High';
  verdict: string;
  signals: string[];
}

interface AnalysisInput {
  diff: string;
  changedFiles: string[];
}

/**
 * Calculate risk score based on deterministic heuristics.
 * No AI - just keyword matching and pattern recognition.
 */
export function calculateRiskScore(input: AnalysisInput): RiskScore {
  const { diff, changedFiles } = input;
  const diffLower = diff.toLowerCase();

  let score = 0;
  const signals: string[] = [];

  // Keyword-based scoring
  const criticalKeywords = [
    { pattern: /password/gi, weight: 2, signal: 'password handling' },
    { pattern: /secret/gi, weight: 2, signal: 'secrets management' },
    { pattern: /token/gi, weight: 2, signal: 'token handling' },
    { pattern: /api[_-]?key/gi, weight: 2, signal: 'API key usage' },
    { pattern: /private[_-]?key/gi, weight: 2, signal: 'private key handling' },
  ];

  const highRiskKeywords = [
    { pattern: /auth/gi, weight: 1.5, signal: 'authentication' },
    { pattern: /session/gi, weight: 1.5, signal: 'session management' },
    { pattern: /permission/gi, weight: 1.5, signal: 'permissions' },
    { pattern: /database/gi, weight: 1.5, signal: 'database access' },
    { pattern: /\bdb\b/gi, weight: 1.5, signal: 'database operations' },
    { pattern: /sql/gi, weight: 1.5, signal: 'SQL queries' },
    { pattern: /exec|eval|system/gi, weight: 2, signal: 'code execution' },
  ];

  const mediumRiskKeywords = [
    { pattern: /config/gi, weight: 1, signal: 'configuration' },
    { pattern: /env/gi, weight: 1, signal: 'environment variables' },
    { pattern: /migrate/gi, weight: 1, signal: 'migrations' },
    { pattern: /deploy/gi, weight: 1, signal: 'deployment' },
    { pattern: /docker/gi, weight: 1, signal: 'container config' },
  ];

  // Check all keywords
  [...criticalKeywords, ...highRiskKeywords, ...mediumRiskKeywords].forEach(({ pattern, weight, signal }) => {
    const matches = diff.match(pattern);
    if (matches && matches.length > 0) {
      score += weight * Math.min(matches.length, 3); // Cap multiplier at 3
      if (!signals.includes(signal)) {
        signals.push(signal);
      }
    }
  });

  // File path patterns (more weight for critical paths)
  changedFiles.forEach(file => {
    const fileLower = file.toLowerCase();

    if (fileLower.includes('auth') || fileLower.includes('session')) {
      score += 2;
      signals.push(`critical path: ${file}`);
    } else if (fileLower.includes('db') || fileLower.includes('database') || fileLower.includes('migration')) {
      score += 1.5;
      signals.push(`database path: ${file}`);
    } else if (fileLower.includes('config') || fileLower.includes('env')) {
      score += 1;
      signals.push(`config path: ${file}`);
    } else if (fileLower.match(/\.(sql|sh|bash)$/)) {
      score += 1.5;
      signals.push(`executable/query file: ${file}`);
    }
  });

  // Diff size impact
  const lines = diff.split('\n');
  const addedLines = lines.filter(l => l.startsWith('+')).length;
  const removedLines = lines.filter(l => l.startsWith('-')).length;
  const changeSize = addedLines + removedLines;

  if (changeSize > 500) {
    score += 1.5;
    signals.push('large changeset');
  } else if (changeSize > 200) {
    score += 1;
    signals.push('medium changeset');
  }

  // Calculate confidence based on signal strength
  const confidence = Math.min(signals.length / 5, 1); // More signals = higher confidence

  // Cap score at 10
  score = Math.min(score, 10);

  // Determine blast radius
  let blastRadius: 'Low' | 'Medium' | 'High';
  if (changedFiles.length > 10 || changeSize > 500) {
    blastRadius = 'High';
  } else if (changedFiles.length > 5 || changeSize > 200) {
    blastRadius = 'Medium';
  } else {
    blastRadius = 'Low';
  }

  // Generate verdict message
  let verdict: string;
  if (score >= 7) {
    verdict = '⚠️  REVIEW CAREFULLY';
  } else if (score >= 4) {
    verdict = '👀 MODERATE ATTENTION';
  } else {
    verdict = '✅ LOW RISK';
  }

  return {
    score: Math.round(score * 10) / 10, // Round to 1 decimal
    confidence,
    blastRadius,
    verdict,
    signals,
  };
}
