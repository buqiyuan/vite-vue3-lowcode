import editorWorker from 'monaco-editor/editor/editor.worker.js?worker';
import jsonWorker from 'monaco-editor/language/json/json.worker.js?worker';
import cssWorker from 'monaco-editor/language/css/css.worker.js?worker';
import * as Monaco from 'monaco-editor/editor/editor.api';
import 'monaco-editor/language/json/monaco.contribution';

/**
 * 只挂编辑器内核和 JSON 语言，避免把 Monaco 全量语言包打进页面。
 * 这是编辑器内存占用过高的主要来源。
 */
const global = globalThis as typeof globalThis & {
  MonacoEnvironment?: {
    getWorker: (workerId: string, label: string) => Worker;
  };
};

global.MonacoEnvironment = {
  getWorker(_workerId: string, label: string) {
    if (label === 'json') return new jsonWorker();
    if (label === 'css' || label === 'scss' || label === 'less') return new cssWorker();
    return new editorWorker();
  },
};

const languages = Monaco.languages.getLanguages();

export { Monaco, languages };
