import type { FetchApiItem, VisualEditorModel } from '@/visual-editor/visual-editor.utils';
import { ContentTypeEnum, RequestEnum } from '@/enums/httpEnum';

const httpMethods = new Set(Object.values(RequestEnum));

export interface SwaggerImportResult {
  models: VisualEditorModel[];
  apis: FetchApiItem[];
}

const contentTypeKey = (raw?: string): keyof typeof ContentTypeEnum => {
  if (!raw) return 'JSON';
  if (raw.includes('multipart') || raw.includes('form-data')) return 'FORM_DATA';
  if (raw.includes('urlencoded')) return 'FORM_URLENCODED';
  if (raw.includes('text/plain')) return 'TEXT';
  return 'JSON';
};

const schemaName = (ref?: string) => ref?.split('/').pop() || '';

const readSchemas = (doc: any): Record<string, any> =>
  doc.definitions || doc.components?.schemas || {};

const readRequestSchemaName = (operation: any) => {
  const parameterRef = operation.parameters?.find((item) => item.schema?.$ref)?.schema?.$ref;
  if (parameterRef) return schemaName(parameterRef);
  const body = operation.requestBody?.content || {};
  const media = body['application/json'] || Object.values(body)[0];
  return schemaName(media?.schema?.$ref);
};

const readResponseSchemaName = (operation: any) => {
  const response = operation.responses?.['200'] || operation.responses?.['201'] || {};
  const media = response.content?.['application/json'] || Object.values(response.content || {})[0];
  return schemaName(media?.schema?.$ref || response.schema?.$ref);
};

/**
 * 把 Swagger 2.0 或 OpenAPI 3 的 JSON 收成编辑器里的模型和接口。
 * 模型名保持 schema 名，不再被接口摘要覆盖。
 */
export function importSwaggerDocument(
  source: unknown,
  createId: () => string,
): SwaggerImportResult {
  const doc = typeof source === 'string' ? JSON.parse(source) : source;
  if (!doc || typeof doc !== 'object') {
    throw new Error('swagger JSON 不能为空');
  }
  const schemas = readSchemas(doc);
  const models: VisualEditorModel[] = Object.entries<any>(schemas).map(([name, model]) => ({
    name,
    key: createId(),
    entitys: Object.entries<any>(model.properties || {}).map(([field, property]) => ({
      key: field,
      name: property.description || field,
      type: property.type || 'string',
      value: '',
    })),
  }));

  const apis: FetchApiItem[] = [];
  Object.entries<any>(doc.paths || {}).forEach(([url, pathItem]) => {
    Object.entries<any>(pathItem).forEach(([method, operation]) => {
      const normalizedMethod = method.toUpperCase();
      if (
        !httpMethods.has(normalizedMethod as RequestEnum) ||
        !operation ||
        typeof operation !== 'object'
      ) {
        return;
      }
      const requestModel = models.find((item) => item.name === readRequestSchemaName(operation));
      const responseModel = models.find((item) => item.name === readResponseSchemaName(operation));
      const produces = operation.produces?.[0] || operation.consumes?.[0];
      const openApiType = Object.keys(operation.requestBody?.content || {})[0];
      apis.push({
        key: createId(),
        name: operation.summary || `${normalizedMethod} ${url}`,
        options: {
          url,
          method: normalizedMethod as RequestEnum,
          contentType: contentTypeKey(openApiType || produces),
        },
        data: {
          bind: requestModel?.key || '',
          recv: responseModel?.key || '',
        },
      });
    });
  });

  if (!models.length && !apis.length) {
    throw new Error('没有解析到模型或接口');
  }
  return { models, apis };
}
