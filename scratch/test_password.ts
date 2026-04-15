import { validatePassword } from '../src/lib/validation';

const testCases = [
  { p: '', expected: 'Password is required' },
  { p: 'short', expected: 'Password must be at least 8 characters long' },
  { p: 'alllowercase', expected: 'Password must contain at least one uppercase letter' },
  { p: 'ALLLOWERCASE1', expected: 'Password must contain at least one lowercase letter' },
  { p: 'AllLowercase', expected: 'Password must contain at least one number' },
  { p: 'AllLowercase1', expected: 'Password must contain at least one special character (@$!%*?&)' },
  { p: 'ValidPassword1@', expected: 'valid' },
];

console.log('--- Password Validation Test ---');
testCases.forEach(({ p, expected }) => {
  const result = validatePassword(p);
  const status = result.isValid ? 'valid' : result.error;
  if (status === expected) {
    console.log(`[PASS] Input: "${p}" -> Result: "${status}"`);
  } else {
    console.log(`[FAIL] Input: "${p}" -> Expected: "${expected}", Got: "${status}"`);
  }
});
