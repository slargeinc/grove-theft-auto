// Checks game.dev.js, because the files in src/ share one scope and only make sense joined together.
import globals from 'globals';
export default [
  {
    files: ['game.dev.js'],
    languageOptions: { sourceType: 'script', ecmaVersion: 2024, globals: { ...globals.browser, THREE: 'readonly' } },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
      'no-func-assign': 'error',
      'no-const-assign': 'error',
      'no-dupe-keys': 'error',
      'no-dupe-args': 'error',
      'no-dupe-else-if': 'error',
      'no-duplicate-case': 'error',
      'no-unreachable': 'error',
      'no-self-assign': 'error',
      'no-self-compare': 'error',
      'no-constant-condition': 'error',
      'no-fallthrough': 'error',
      'use-isnan': 'error',
      'valid-typeof': 'error',
    },
  },
];
