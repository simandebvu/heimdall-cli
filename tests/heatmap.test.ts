import { describe, it, expect } from 'vitest';
import { generateHeatmap } from '../src/core/analysis/heatmap.js';

describe('Heatmap Generation', () => {
  it('should generate heatmap for multiple files', () => {
    const diff = `
diff --git a/auth/session.ts b/auth/session.ts
+++ b/auth/session.ts
@@ -1,3 +1,5 @@
+const password = 'test';

diff --git a/db/queries.sql b/db/queries.sql
+++ b/db/queries.sql
@@ -1,2 +1,3 @@
+SELECT * FROM users WHERE id = $1;
`;

    const heatmap = generateHeatmap({ diff, changedFiles: ['auth/session.ts', 'db/queries.sql'] });
    expect(heatmap).toHaveLength(2);
    expect(heatmap.some(h => h.file === 'auth/session.ts')).toBe(true);
    expect(heatmap.some(h => h.file === 'db/queries.sql')).toBe(true);
  });

  it('should sort files by risk level', () => {
    const diff = `
diff --git a/README.md b/README.md
+++ b/README.md
@@ -1,1 +1,2 @@
+# Documentation

diff --git a/auth/password.ts b/auth/password.ts
+++ b/auth/password.ts
@@ -1,1 +1,2 @@
+const secret = 'key';
`;

    const heatmap = generateHeatmap({ diff, changedFiles: ['README.md', 'auth/password.ts'] });
    expect(heatmap[0].score).toBeGreaterThan(heatmap[1].score);
    expect(heatmap[0].file).toBe('auth/password.ts');
  });

  it('should handle single file changes', () => {
    const diff = `
diff --git a/src/utils.ts b/src/utils.ts
+++ b/src/utils.ts
@@ -1,1 +1,2 @@
+export function helper() {}
`;

    const heatmap = generateHeatmap({ diff, changedFiles: ['src/utils.ts'] });
    expect(heatmap).toHaveLength(1);
    expect(heatmap[0].file).toBe('src/utils.ts');
  });

  it('should calculate risk scores correctly', () => {
    const diff = `
diff --git a/auth/session.ts b/auth/session.ts
+++ b/auth/session.ts
@@ -1,3 +1,5 @@
+const password = 'test';
`;

    const heatmap = generateHeatmap({ diff, changedFiles: ['auth/session.ts'] });
    expect(heatmap[0].score).toBeGreaterThan(0);
    expect(typeof heatmap[0].score).toBe('number');
  });

  it('should handle empty diffs', () => {
    const heatmap = generateHeatmap({ diff: '', changedFiles: [] });
    expect(heatmap).toHaveLength(0);
  });

  it('should assign HIGH/MED/LOW labels', () => {
    const diff = `
diff --git a/auth/login.ts b/auth/login.ts
+++ b/auth/login.ts
@@ -1,1 +1,2 @@
+const token = 'secret';

diff --git a/utils/helper.ts b/utils/helper.ts
+++ b/utils/helper.ts
@@ -1,1 +1,2 @@
+export const config = {};
`;

    const heatmap = generateHeatmap({ diff, changedFiles: ['auth/login.ts', 'utils/helper.ts'] });
    expect(['HIGH', 'MED', 'LOW']).toContain(heatmap[0].level);
  });
});
