// eslint.config.js
import globals from 'globals';
import pluginJs from '@eslint/js';
import pluginReact from 'eslint-plugin-react';
import pluginJsxA11y from 'eslint-plugin-jsx-a11y';
import pluginNext from '@next/eslint-plugin-next';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier';
import eslintPluginPrettier from 'eslint-plugin-prettier'; // Добавлен импорт

export default tseslint.config(
    pluginJs.configs.recommended, // Заменяет eslint:recommended
    ...tseslint.configs.recommended, // Заменяет plugin:@typescript-eslint/recommended
    {
        files: ['**/*.{js,jsx,ts,tsx}'],
        plugins: {
            prettier: eslintPluginPrettier,
            react: pluginReact,
            'jsx-a11y': pluginJsxA11y,
            '@next/next': pluginNext,
        },
        languageOptions: {
            globals: {
                ...globals.browser,
                ...globals.node,
                AudioWorkletGlobalScope: false,
            },
            parser: tseslint.parser, // Указываем парсер для TypeScript
            parserOptions: {
                ecmaFeatures: {
                    jsx: true,
                },
                ecmaVersion: 'latest',
                sourceType: 'module',
                project: './tsconfig.json', // Путь к tsconfig.json
            },
        },
        settings: {
            react: {
                version: 'detect',
            },
        },
        rules: {
            indent: ['error', 4],
            // Отключает требование импорта React в JSX файлах (необходимо для Next.js и React 17+).
            'react/react-in-jsx-scope': 'off',
            // Отключает правила prop-types, так как в TypeScript они обычно не нужны.
            'react/prop-types': 'off',
            // Разрешает использование Spread-атрибутов в JSX (например, <Component {...props} />).
            'react/jsx-props-no-spreading': 'off',
            // Разрешает неиспользуемые переменные, если они начинаются с подчеркивания (например, _event).
            '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
            // Отключает некоторые правила TypeScript, которые могут быть слишком строгими или несовместимыми с Next.js.
            '@typescript-eslint/explicit-module-boundary-types': 'off', // Не требует явного указания типов возвращаемых значений функций.
            '@typescript-eslint/no-explicit-any': 'warn', // Предупреждает об использовании `any`.

            'prettier/prettier': 'error', // Включает Prettier в ESLint
            ...eslintConfigPrettier.rules, // Отключает конфликтующие правила
        },
      ignores: [
        "**/node_modules/",
        "dist/",
        ".next/",
        "out/",
        "*.min.js",
        "*.config.js",
        ".env*",
        "!.eslintrc.js",
        "docs/"
      ]
    }
    // Возможно, вам придется добавить дополнительные конфигурации для Next.js
    // Например, если next/core-web-vitals имеет свои специфические правила
    // pluginNext.configs.recommended, // или как-то иначе для Next.js
);
