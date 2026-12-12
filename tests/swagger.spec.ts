import { describe, expect, it } from 'vite-plus/test';
import { importSwaggerDocument, mergeSwaggerImport } from '@/visual-editor/runtime/swagger';

const ids = () => {
  let n = 0;
  return () => `id-${n++}`;
};

describe('swagger 导入', () => {
  it('解析 swagger 2，并且不把接口摘要写进模型名', () => {
    const result = importSwaggerDocument(
      {
        swagger: '2.0',
        definitions: {
          User: {
            properties: {
              name: { type: 'string', description: '姓名' },
            },
          },
        },
        paths: {
          '/user': {
            post: {
              summary: '创建用户',
              consumes: ['application/json'],
              parameters: [{ schema: { $ref: '#/definitions/User' } }],
            },
          },
        },
      },
      ids(),
    );
    expect(result.models[0].name).toBe('User');
    expect(result.models[0].entitys[0]).toMatchObject({ key: 'name', name: '姓名' });
    expect(result.apis[0]).toMatchObject({
      name: '创建用户',
      options: { method: 'POST', contentType: 'JSON', url: '/user' },
      data: { bind: result.models[0].key },
    });
  });

  it('解析 OpenAPI 3 的请求和响应模型', () => {
    const result = importSwaggerDocument(
      {
        openapi: '3.0.0',
        components: {
          schemas: {
            Login: { properties: { username: { type: 'string' } } },
            Token: { properties: { token: { type: 'string' } } },
          },
        },
        paths: {
          '/login': {
            post: {
              summary: '登录',
              requestBody: {
                content: { 'application/json': { schema: { $ref: '#/components/schemas/Login' } } },
              },
              responses: {
                '200': {
                  content: {
                    'application/json': { schema: { $ref: '#/components/schemas/Token' } },
                  },
                },
              },
            },
          },
        },
      },
      ids(),
    );
    const login = result.models.find((item) => item.name === 'Login');
    const token = result.models.find((item) => item.name === 'Token');
    expect(result.apis[0].data).toEqual({ bind: login?.key, recv: token?.key });
  });

  it('只补充时保留已有模型，替换时才整份覆盖', () => {
    const current = {
      models: [{ key: 'old', name: 'QA模型', entitys: [] }],
      apis: [
        {
          key: 'api-old',
          name: '旧接口',
          options: { url: '/old', method: 'GET' as const, contentType: 'JSON' as const },
          data: { bind: '', recv: '' },
        },
      ],
    };
    const imported = {
      models: [
        { key: 'new', name: 'QA模型', entitys: [] },
        { key: 'extra', name: '新模型', entitys: [] },
      ],
      apis: [
        {
          key: 'api-new',
          name: '新接口',
          options: { url: '/new', method: 'POST' as const, contentType: 'JSON' as const },
          data: { bind: '', recv: '' },
        },
      ],
    };
    const appended = mergeSwaggerImport(current, imported, 'append');
    expect(appended.models.map((item) => item.name)).toEqual(['QA模型', '新模型']);
    expect(appended.models[0].key).toBe('old');
    expect(appended.apis.map((item) => item.key)).toEqual(['api-old', 'api-new']);
    const replaced = mergeSwaggerImport(current, imported, 'replace');
    expect(replaced.models.map((item) => item.key)).toEqual(['new', 'extra']);
    expect(replaced.apis.map((item) => item.key)).toEqual(['api-new']);
  });
});
