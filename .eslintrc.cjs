module.exports = {
  // ищет конфиг в корне (не выше корня)
  root: true,

  // типа переменные окружения
  env: {
    browser: true,
    node: true
  },

  // подключение наборов правил от eslint и партнеров
  extends: [
    // базовые правила ESLint для JavaScript.
    'eslint:recommended',
    // обязательные правила для Vue (от `eslint-plugin-vue`).
    'plugin:vue/essential',
    // интеграция Prettier с ESLint (выключает конфликтующие правила стиля)
    'plugin:prettier/recommended'
  ],

  // плагины
  plugins: [
    // добавляет правила для Vue-файлов (`*.vue`).
    'vue',
    // интеграция с Prettier (форматтером кода).
    'prettier'
  ],

  // кастомные правила
  rules: {
    // ошибка, если код не соответствует Prettier-форматированию
    'prettier/prettier': ['warn'],
    'no-console': 'warn',
    'no-debugger': 'warn',
    // отключает ошибку, которая требует сложного имения компонента Vue
    'vue/multi-word-component-names': 'off',
    'vue/max-attributes-per-line': [
      'error',
      {
        singleline: {
          max: 1
        },
        multiline: {
          max: 1
        }
      }
    ]
  },
  // настройка парсера
  parserOptions: {
    // возможно надо будет установить npm i -D @babel/eslint-parser
    parser: '@babel/eslint-parser',
    ecmaVersion: 2020,
    sourceType: 'module',
    requireConfigFile: false
  }
};
