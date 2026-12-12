import { resolve } from 'node:path';
import { defineConfig, loadEnv, type ConfigEnv, lazyPlugins } from 'vite-plus';
import vue from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx';
import { ElementPlusResolver, VantResolver } from 'unplugin-vue-components/resolvers';
import AutoImport from 'unplugin-auto-import/vite';
import Components from 'unplugin-vue-components/vite';
import UnoCSS from 'unocss/vite';
import { lowcodePreviewPlugin } from './vite/lowcode-preview';

// https://vite.dev/config/
export default ({ mode }: ConfigEnv) => {
  const env = loadEnv(mode, process.cwd());
  const dropConsole = env.VITE_DROP_CONSOLE === 'true';

  return defineConfig({
    lint: {
      ignorePatterns: ['dist/**', 'public/**', 'auto-imports.d.ts', 'components.d.ts'],
      jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
      rules: { 'vite-plus/prefer-vite-plus-imports': 'error' },
      options: { typeAware: true, typeCheck: true },
      overrides: [
        {
          files: ['src/visual-editor/hooks/useSandbox.ts'],
          rules: { 'typescript/no-implied-eval': 'off' },
        },
      ],
    },
    fmt: {
      printWidth: 100,
      semi: true,
      vueIndentScriptAndStyle: true,
      singleQuote: true,
      trailingComma: 'all',
      proseWrap: 'never',
      htmlWhitespaceSensitivity: 'strict',
      sortPackageJson: false,
      ignorePatterns: [
        '/dist/*',
        '.local',
        '.output.js',
        '/node_modules/**',
        '**/*.svg',
        '**/*.sh',
        '/public/*',
      ],
    },
    base: env.VITE_BASE_URL || '/',
    plugins: lazyPlugins(() => [
      vue(),
      vueJsx(),
      UnoCSS(),
      lowcodePreviewPlugin(),
      AutoImport({
        dts: 'auto-imports.d.ts',
        imports: ['vue', 'vue-router'],
        vueTemplate: true,
      }),
      // 全量样式已在入口引入，解析器只负责按需引入组件，避免再走一遍 sass 主题编译。
      Components({
        dts: 'components.d.ts',
        resolvers: [
          ElementPlusResolver({ importStyle: false }),
          VantResolver({ importStyle: false }),
        ],
      }),
    ]),
    resolve: {
      alias: {
        '@': resolve(import.meta.dirname, 'src'),
      },
    },
    css: {
      modules: {
        localsConvention: 'camelCase',
      },
      preprocessorOptions: {
        scss: {
          silenceDeprecations: ['import'],
        },
      },
    },
    build: {
      cssCodeSplit: true,
      sourcemap: false,
      chunkSizeWarningLimit: 1500,
      rolldownOptions: {
        input: {
          main: resolve(import.meta.dirname, 'index.html'),
          preview: resolve(import.meta.dirname, 'preview/index.html'),
        },
        output: dropConsole
          ? {
              minify: {
                compress: {
                  dropConsole: true,
                  dropDebugger: true,
                },
              },
            }
          : {},
      },
    },
    server: {
      host: '0.0.0.0',
      port: 10086,
      open: false,
      cors: true,
      proxy: {
        '/api': {
          target: 'https://nest-api.buqiyuan.site/api/admin/',
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/api\//, '/'),
        },
      },
    },
    preview: {
      host: '0.0.0.0',
      port: 4173,
    },
    test: {
      environment: 'node',
      include: ['tests/**/*.spec.ts'],
    },
  });
};
