interface TestSuggestion {
  test: string;
  reason: string;
}

interface TestSuggestionInput {
  diff: string;
  changedFiles: string[];
}

/**
 * Suggest ONE critical test based on detected patterns.
 * Even heuristic suggestions feel "smart" and get shared.
 */
export function suggestCriticalTest(input: TestSuggestionInput): TestSuggestion | null {
  const { diff, changedFiles } = input;
  const diffLower = diff.toLowerCase();

  // Priority order: most critical patterns first

  // Authentication changes
  if (diffLower.includes('auth') || diffLower.includes('login') || diffLower.includes('session')) {
    return {
      test: 'Test authentication with expired/invalid tokens',
      reason: 'Auth changes detected - verify security boundaries hold',
    };
  }

  // Password/secret handling
  if (diffLower.includes('password') || diffLower.includes('secret') || diffLower.includes('token')) {
    return {
      test: 'Verify secrets are never logged or exposed in responses',
      reason: 'Credential handling detected - ensure no leakage vectors',
    };
  }

  // Database changes
  if (diffLower.includes('database') || diffLower.includes('db') || diffLower.includes('sql') || diffLower.includes('query')) {
    return {
      test: 'Test with malformed/SQL injection payloads',
      reason: 'Database operations detected - verify input sanitization',
    };
  }

  // Permission/authorization
  if (diffLower.includes('permission') || diffLower.includes('authorize') || diffLower.includes('role')) {
    return {
      test: 'Test access with unauthorized user roles',
      reason: 'Permission logic detected - verify access controls work',
    };
  }

  // API endpoints
  if (diffLower.includes('api') || diffLower.includes('endpoint') || diffLower.includes('route')) {
    return {
      test: 'Test API with missing/invalid required parameters',
      reason: 'API surface changed - verify validation and error handling',
    };
  }

  // Environment/config
  if (diffLower.includes('env') || diffLower.includes('config')) {
    return {
      test: 'Test with missing environment variables',
      reason: 'Config changes detected - ensure graceful degradation',
    };
  }

  // Migration files
  if (changedFiles.some(f => f.toLowerCase().includes('migration'))) {
    return {
      test: 'Test migration rollback scenario',
      reason: 'Schema migration detected - verify reversibility',
    };
  }

  // File uploads/processing
  if (diffLower.includes('upload') || diffLower.includes('file')) {
    return {
      test: 'Test with oversized and malformed files',
      reason: 'File handling detected - verify size limits and validation',
    };
  }

  // No specific pattern matched
  return null;
}
