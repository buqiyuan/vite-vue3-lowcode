/*
 * @Author: 卜启缘
 * @Date: 2021-06-27 13:15:19
 * @LastEditTime: 2022-07-02 23:12:37
 * @LastEditors: 卜启缘
 * @Description:
 * @FilePath: /vite-vue3-lowcode/src/visual-editor/components/left-aside/components/data-source/utils.tsx
 */
import { ElMessage } from 'element-plus';
import { generateNanoid } from '@/visual-editor/utils';
import MonacoEditor from '@/visual-editor/components/common/monaco-editor/MonacoEditor';
import { useVisualData } from '@/visual-editor/hooks/useVisualData';
import { useModal } from '@/visual-editor/hooks/useModal';
import { importSwaggerDocument } from '@/visual-editor/runtime/swagger';

/**
 * @description 导入丝袜哥, eg: 简单的解析代码，需要根据自己需要完善
 * @param {object} swagger 丝袜哥JSON字符串
 * @returns { apis, models }
 */
export const importSwaggerJson = (swagger: unknown) =>
  importSwaggerDocument(swagger, generateNanoid);

/**
 * @description 显示导入swagger JSON模态框
 */
export const useImportSwaggerJsonModal = () => {
  const { updateModel, updateFetchApi } = useVisualData();

  let schemaText = '';
  const handleSchemaChange = (val: string) => {
    schemaText = val;
  };
  return {
    showImportSwaggerJsonModal: () =>
      useModal({
        title: '导入swagger JSON (支持swagger: 2.0)',
        props: {
          width: 760,
        },
        content: () => (
          <MonacoEditor
            code=""
            layout={{ width: 700, height: 600 }}
            vid={-1}
            onChange={handleSchemaChange}
            title=""
          />
        ),
        onConfirm: () => {
          try {
            const { models, apis } = importSwaggerJson(schemaText);
            updateModel(models, true);
            updateFetchApi(apis, true);
            ElMessage.success(`导入成功：${models.length} 个模型，${apis.length} 个接口`);
          } catch (e) {
            ElMessage.error('导入失败！请检查 Swagger 2.0 或 OpenAPI 3 JSON 是否有误！');
            console.error(e);
          }
        },
      }),
  };
};
