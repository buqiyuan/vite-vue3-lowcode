/** Monaco 0.58 的子路径没有单独的类型入口，运行时 API 与主入口一致。 */
declare module 'monaco-editor/editor/editor.api' {
  export * from 'monaco-editor';
}

declare module 'monaco-editor/language/json/monaco.contribution';
