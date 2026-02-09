import { describe, it, expect } from 'vitest';
import { calculateRiskScore } from '../src/core/analysis/riskScoring.js';

describe('Risk Scoring', () => {
  it('should assign high risk for password-related changes', () => {
    const diff = `
diff --git a/auth/login.ts b/auth/login.ts
+++ b/auth/login.ts
@@ -10,3 +10,4 @@
-const password = 'old';
+const password = 'new_password_hash';
`;

    const result = calculateRiskScore({ diff, changedFiles: ['auth/login.ts'] });
    expect(result.score).toBeGreaterThanOrEqual(5);
    expect(result.confidence).toBeGreaterThan(0);
  });

  it('should assign medium risk for SQL file changes', () => {
    const diff = `
diff --git a/db/queries.sql b/db/queries.sql
+++ b/db/queries.sql
@@ -1,3 +1,4 @@
 SELECT * FROM users;
+DELETE FROM sessions WHERE expired = true;
`;

    const result = calculateRiskScore({ diff, changedFiles: ['db/queries.sql'] });
    expect(result.score).toBeGreaterThanOrEqual(3);
  });

  it('should assign low risk for documentation changes', () => {
    const diff = `
diff --git a/README.md b/README.md
+++ b/README.md
@@ -1,3 +1,4 @@
 # Project Title
+Added new documentation section
`;

    const result = calculateRiskScore({ diff, changedFiles: ['README.md'] });
    expect(result.score).toBeLessThanOrEqual(3);
  });

  it('should detect auth-related keywords', () => {
    const diff = `
diff --git a/src/auth/session.ts b/src/auth/session.ts
+++ b/src/auth/session.ts
@@ -5,2 +5,3 @@
 export function createSession(token: string) {
+  // Extend session timeout
+  return { token, expiresIn: '7d' };
 }
`;

    const result = calculateRiskScore({ diff, changedFiles: ['src/auth/session.ts'] });
    expect(result.score).toBeGreaterThanOrEqual(4);
    expect(result.signals.some(s => s.includes('auth') || s.includes('session') || s.includes('token'))).toBe(true);
  });

  it('should handle empty diffs', () => {
    const result = calculateRiskScore({ diff: '', changedFiles: [] });
    expect(result.score).toBe(0);
  });

  it('should increase risk for large diffs', () => {
    const largeDiff = 'diff --git a/file.ts b/file.ts\n' + '+new line\n'.repeat(600);
    const result = calculateRiskScore({ diff: largeDiff, changedFiles: ['file.ts'] });
    expect(result.blastRadius).toBe('High');
  });

  it('should detect multiple risk signals', () => {
    const diff = `
diff --git a/auth/password.ts b/auth/password.ts
+++ b/auth/password.ts
@@ -1,5 +1,8 @@
-function hashPassword(pwd: string) {
+function hashPassword(pwd: string, secret: string) {
+  const apiKey = process.env.API_KEY;
   return hash(pwd);
 }
`;

    const result = calculateRiskScore({ diff, changedFiles: ['auth/password.ts'] });
    expect(result.signals.length).toBeGreaterThanOrEqual(3);
    const signalsText = result.signals.join(' ');
    expect(signalsText.toLowerCase()).toMatch(/password|secret|api/);
  });
});
