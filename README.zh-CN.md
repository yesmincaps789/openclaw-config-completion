# OpenClaw Config Schema 工具

[English](./README.md)

这个工具用于生成和维护 `openclaw.json` 的 JSON Schema。

## 功能

- 从 OpenClaw 源码配置定义直接生成 schema。
- 自动合并频道与插件扩展配置 schema。
- 提供一致性检查，避免提交过期的生成文件。
- 生成结果可用于任意支持 JSON Schema 的编辑器或校验器。

## 工作原理

生成后的 JSON Schema 位于：`schemas/openclaw.schema.json`。

Schema 的源码真值来自：

- `src/config/zod-schema.ts`
- `src/config/schema.ts`
- OpenClaw 插件/频道注册加载出的配置 schema

## 重新生成 Schema

在仓库根目录执行：

```bash
node tools/openclaw-config-schema/scripts/generate-schema.mjs
```

或者在工具目录执行：

```bash
npm run generate:schema
```

## 校验 Schema 是否最新

```bash
npm run check:schema
```

## 输出文件

- `schemas/openclaw.schema.json`
