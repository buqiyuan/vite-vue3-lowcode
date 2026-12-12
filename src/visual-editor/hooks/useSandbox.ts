export interface SandboxContext {
  toast: (message: string) => void;
  navigate: (path: string) => void;
  models: unknown;
  pagePath: string;
}

/**
 * 在受限参数里执行用户脚本。
 * 脚本只能拿到 ctx 上明确提供的 toast、navigate、models 和 pagePath，不把 window 当参数传进去。
 */
export function runInSandbox(code: string, ctx: SandboxContext) {
  const source = code.trim();
  if (!source) return undefined;
  const runner = new Function(
    'ctx',
    `"use strict";
const { toast, navigate, models, pagePath } = ctx;
${source}`,
  );
  return runner(ctx);
}
