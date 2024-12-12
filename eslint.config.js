import { defineConfig } from 'eslint-define-config';

export default defineConfig([
    {
        languageOptions: {
            globals: {
                document: 'readonly',
                navigator: 'readonly',
                window: 'readonly'
            },
            parserOptions: {
                ecmaVersion: 2021,
                sourceType: 'module'
            }
        },
        extends: [
            'eslint:recommended'
        ],
        rules: {
            // 自定义规则可以在这里添加
        }
    }
]);
