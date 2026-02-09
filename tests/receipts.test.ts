import { describe, it, expect } from 'vitest';
import { generateRiskReceipts } from '../src/core/analysis/receipts.js';

describe('Risk Receipts', () => {
  it('should generate receipts for keyword matches', () => {
    const diff = `
diff --git a/auth.ts b/auth.ts
+++ b/auth.ts
@@ -5,2 +5,3 @@
+const password = 'hash';
`;

    const receipts = generateRiskReceipts({ diff, changedFiles: ['auth.ts'] });
    expect(receipts.length).toBeGreaterThan(0);
    expect(receipts.some(r => r.matched.toLowerCase().includes('password'))).toBe(true);
  });

  it('should show file path in receipts', () => {
    const diff = `
diff --git a/auth/session.ts b/auth/session.ts
+++ b/auth/session.ts
@@ -1,1 +1,2 @@
+const token = 'abc';
`;

    const receipts = generateRiskReceipts({ diff, changedFiles: ['auth/session.ts'] });
    expect(receipts.some(r => r.file === 'auth/session.ts')).toBe(true);
  });

  it('should detect multiple keywords', () => {
    const diff = 'diff --git a/file.ts b/file.ts\n+const secret = "x";\n+const token = "y";';
    const receipts = generateRiskReceipts({ diff, changedFiles: ['file.ts'] });

    expect(receipts.length).toBeGreaterThanOrEqual(2);
  });

  it('should handle empty inputs', () => {
    const receipts = generateRiskReceipts({ diff: '', changedFiles: [] });
    expect(receipts.length).toBeGreaterThanOrEqual(0);
  });

  it('should detect SQL patterns', () => {
    const diff = 'diff --git a/db.sql b/db.sql\n+CREATE TABLE users (id INT);';
    const receipts = generateRiskReceipts({ diff, changedFiles: ['db.sql'] });

    expect(receipts.some(r => r.matched.toLowerCase().includes('schema'))).toBe(true);
  });

  it('should identify file path risks', () => {
    const diff = 'diff --git a/auth/login.ts b/auth/login.ts\n+const x = 1;';
    const receipts = generateRiskReceipts({ diff, changedFiles: ['auth/login.ts'] });

    expect(receipts.some(r => r.type === 'file-path')).toBe(true);
  });
});
