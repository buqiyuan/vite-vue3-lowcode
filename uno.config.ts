import { defineConfig, presetWind3, transformerDirectives, transformerVariantGroup } from 'unocss';

/**
 * 用 UnoCSS 的 Wind3 预设承接原来的 WindiCSS 工具类。
 * `w-160px`、`!p-6px`、分数宽度这类写法都靠这套预设，而不是再维护一份 Tailwind 配置。
 */
export default defineConfig({
  presets: [presetWind3({ dark: 'class' })],
  transformers: [transformerDirectives(), transformerVariantGroup()],
});
