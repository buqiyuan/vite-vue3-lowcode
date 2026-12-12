declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<Record<string, any>, Record<string, any>, any>;
  export default component;
}

declare module 'mitt' {
  import mitt from 'mitt';
  export default mitt;
}

declare module 'blueimp-md5' {
  import md5 from 'blueimp-md5';
  export default md5;
}

declare module 'virtual:*' {
  const result: any;
  export default result;
}
