// Схема конфига dsh-agent-core. Живые поля помечены volatile: правка в
// Settings → Инструменты применяется к промпту без перезапуска (Loader
// обновляет ссылки и шлёт loader/volatile-update). Порядок секции — обычное
// поле: меняется только следующей активацией.

import z from '@deepseek-ai/schemastery'
import {
  DEFAULT_DOMAINS,
  DEFAULT_HEADER,
  DEFAULT_INSTALL,
  DEFAULT_NIX,
  DEFAULT_RULES,
} from './defaults.js'

export const Config = z.object({
  header: z.string().default(DEFAULT_HEADER).volatile(),
  order: z.number().default(18000),
  rules: z.array(z.string()).default(DEFAULT_RULES).volatile(),
  domains: z.array(z.object({
    domain: z.string(),
    tool: z.string(),
    fallback: z.string().default('—'),
    when: z.string().default(''),
  })).default(DEFAULT_DOMAINS).volatile(),
  nix: z.object({
    shell: z.string().default(DEFAULT_NIX.shell),
    oneoff: z.string().default(DEFAULT_NIX.oneoff),
    persistent: z.string().default(DEFAULT_NIX.persistent),
    rule: z.string().default(DEFAULT_NIX.rule),
  }).default(DEFAULT_NIX).volatile(),
  install: z.array(z.object({
    name: z.string(),
    how: z.string(),
  })).default(DEFAULT_INSTALL).volatile(),
})
