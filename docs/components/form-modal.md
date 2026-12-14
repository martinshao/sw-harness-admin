# FormModal：生命周期（Documented v1）

公开入口：[源码](../../src/shared/components/FormModal.tsx)；真实使用：[客户表单](../../src/features/customers/components/CustomerFormDialog.tsx)。当前采用按需挂载，不额外添加 open 协议：打开时挂载、关闭时卸载，Feature 持有 form、entity id、校验、请求和焦点恢复。

输入 title/children/dirty/pending/onSubmit/onClose，submitDisabled 用于结果不确定。pending 禁止取消、Esc、mask 关闭；dirty 取消先确认，拒绝放弃不清字段。Feature 必须同步锁防止同事件重复提交；成功后回调关闭，失败保留表单。切实体用稳定 key，详情未就绪不创建可提交表单；后台错误不卸载已有草稿。

同步校验失败直接聚焦，异步错误等待字段解除 disabled 后聚焦。调用方关闭后恢复原触发器，原行已消失时回 main。测试：[Shared](../../tests/integration/shared-patterns.test.tsx)、[Form](../../tests/integration/customer-form.test.tsx)、[浏览器](../../tests/e2e/customers.spec.ts)。不在容器中定义 Schema 或 API。
