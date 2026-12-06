import { describe, expect, it } from 'vite-plus/test';
import { importSwaggerDocument } from '@/visual-editor/runtime/swagger';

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
});
