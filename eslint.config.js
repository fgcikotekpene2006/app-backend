// @ts-check
import js from '@eslint/js';
import tseslint from '@typescript-eslint/eslint-plugin';
import tsparser from '@typescript-eslint/parser';
import importPlugin from 'eslint-plugin-import';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

const MODULES = [
  'me',
  'dashboard',
  'members',
  'connections',
  'feed',
  'events',
  'gallery',
  'chapters',
  'businesses',
  'dues',
  'activities',
  'admin',
  'auth-hooks',
];

export default [
  { ignores: ['dist/**', 'node_modules/**', 'coverage/**', '.history/**'] },
  js.configs.recommended,
  {
    files: ['**/*.ts'],
    languageOptions: {
      parser: tsparser,
      parserOptions: {
        sourceType: 'module',
        ecmaVersion: 2023,
      },
      globals: { ...globals.node, ...globals.es2023 },
    },
    plugins: {
      '@typescript-eslint': tseslint,
      import: importPlugin,
    },
    settings: {
      'import/resolver': {
        typescript: { project: './tsconfig.json' },
      },
    },
    rules: {
      ...tseslint.configs.recommended.rules,
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-console': ['warn', { allow: ['error'] }],
      // Modules never import another module's repository; cross-module needs go through the service.
      'import/no-restricted-paths': [
        'error',
        {
          zones: MODULES.flatMap((mod) => ({
            target: MODULES.filter((m) => m !== mod).map((m) => `./src/modules/${m}`),
            from: `./src/modules/${mod}/${mod}.repository.ts`,
            message: `Only ${mod}.service.ts may import ${mod}.repository.ts; cross-module access must go through that module's service layer.`,
          })),
        },
      ],
      // Only *.repository.ts and src/lib/prisma.ts may import @prisma/client.
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@prisma/client',
              message:
                'Import @prisma/client only from *.repository.ts files or src/lib/prisma.ts.',
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      '**/*.repository.ts',
      'src/lib/prisma.ts',
      'src/lib/prisma-errors.ts',
      'src/lib/prisma-errors.test.ts',
      'prisma/seed.ts',
    ],
    rules: {
      'no-restricted-imports': 'off',
    },
  },
  prettier,
];
