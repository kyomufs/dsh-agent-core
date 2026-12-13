// Страница Settings → Инструменты для dsh-toolmap.
// Два режима: «Просмотр» — рендер секции ровно в том виде, в каком она уходит
// в системный промпт; «Редактирование» — YAML конфига плагина. Сохранение идёт
// через ConfigForms, секция промпта читает конфиг на лету, без перезапуска.
window.__ModuleLoader__.load({
  id: 'dsh-toolmap',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const PKG = 'toolmap';
    const FIELDS = ['header', 'rules', 'domains', 'nix', 'install'];
    const DEFAULT_HEADER = 'Инструментарий (единый манифест)';
    const NIX_KEYS = ['shell', 'oneoff', 'persistent', 'rule'];
    const DOMAIN_KEYS = ['domain', 'tool', 'fallback', 'when'];
    const INSTALL_KEYS = ['name', 'how'];

    const colors = {
      text: 'var(--dsw-alias-label-primary, #111827)',
      muted: 'var(--dsw-alias-label-secondary, #6b7280)',
      line: 'var(--dsw-alias-settings-card-stroke, #e5e7eb)',
      card: 'var(--dsw-alias-settings-card-fill, transparent)',
      accent: 'var(--dsw-alias-accent-fill, #2563eb)',
      danger: 'var(--dsw-alias-danger-fill, #dc2626)',
    };

    const mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

    const styles = {
      root: { display: 'flex', flexDirection: 'column', gap: 12, color: colors.text },
      card: {
        border: `1px solid ${colors.line}`, background: colors.card, borderRadius: 12,
        padding: 16, display: 'flex', flexDirection: 'column', gap: 10,
      },
      row: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
      label: { fontSize: 12, color: colors.muted },
      btn: {
        padding: '6px 10px', borderRadius: 8, cursor: 'pointer', fontSize: 13,
        border: `1px solid ${colors.line}`, background: 'transparent', color: colors.text,
      },
      primary: {
        padding: '7px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 13,
        border: `1px solid ${colors.accent}`, background: colors.accent, color: '#fff',
      },
      tab: {
        padding: '5px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 13,
        border: `1px solid ${colors.line}`, background: 'transparent', color: colors.muted,
      },
      tabActive: {
        padding: '5px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 13,
        border: `1px solid ${colors.accent}`, background: 'transparent', color: colors.accent,
        fontWeight: 600,
      },
      pre: {
        margin: 0, padding: 12, borderRadius: 8, border: `1px solid ${colors.line}`,
        fontFamily: mono, fontSize: 12, lineHeight: 1.55, whiteSpace: 'pre-wrap',
        overflowWrap: 'anywhere', maxHeight: 480, overflow: 'auto',
      },
      textarea: {
        width: '100%', boxSizing: 'border-box', minHeight: 360, padding: 12,
        borderRadius: 8, border: `1px solid ${colors.line}`, background: 'transparent',
        color: colors.text, fontFamily: mono, fontSize: 12, lineHeight: 1.55,
        resize: 'vertical', tabSize: 2,
      },
      muted: { color: colors.muted, fontSize: 12, margin: 0 },
      err: { color: colors.danger, fontSize: 12, margin: 0 },
      ok: { color: colors.accent, fontSize: 12, margin: 0 },
      badge: {
        fontSize: 11, padding: '2px 8px', borderRadius: 999,
        border: `1px solid ${colors.line}`, color: colors.muted,
      },
      code: { fontFamily: mono, fontSize: '0.95em' },
      viewTitle: { margin: 0, fontSize: 18, lineHeight: 1.3, fontWeight: 600 },
      viewIntro: { margin: 0, fontSize: 13, color: colors.muted, lineHeight: 1.5 },
      sectionHead: {
        display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6,
        fontSize: 12, fontWeight: 600, letterSpacing: '0.02em', textTransform: 'uppercase', color: colors.muted,
      },
      count: { fontWeight: 400, letterSpacing: 0, textTransform: 'none' },
      tableWrap: { overflowX: 'auto', border: `1px solid ${colors.line}`, borderRadius: 10 },
      table: { width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', fontSize: 13, lineHeight: 1.5 },
      th: {
        textAlign: 'left', verticalAlign: 'top', padding: '8px 10px', fontSize: 11,
        fontWeight: 600, letterSpacing: '0.03em', textTransform: 'uppercase', color: colors.muted,
        borderBottom: `1px solid ${colors.line}`, background: 'rgba(127,127,127,0.10)',
      },
      td: {
        verticalAlign: 'top', padding: '9px 10px', borderTop: `1px solid ${colors.line}`,
        overflowWrap: 'anywhere', wordBreak: 'break-word',
      },
      tdMuted: { color: colors.muted },
      cellTool: { fontFamily: mono, fontSize: 12, overflowWrap: 'anywhere' },
      nixRow: { display: 'grid', gridTemplateColumns: '120px minmax(0, 1fr)', gap: 10, alignItems: 'baseline' },
      nixLabel: { fontSize: 12, color: colors.muted },
      nixCode: {
        fontFamily: mono, fontSize: 12, background: 'rgba(127,127,127,0.08)',
        borderRadius: 6, padding: '3px 7px', overflowWrap: 'anywhere',
      },
      domainList: { border: `1px solid ${colors.line}`, borderRadius: 10, overflow: 'hidden' },
      domainCard: {
        padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 4,
        borderTop: `1px solid ${colors.line}`,
      },
      domainHead: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 },
      domainName: { fontSize: 14, fontWeight: 600, lineHeight: 1.4, overflowWrap: 'anywhere' },
      toolChip: {
        fontFamily: mono, fontSize: 11.5, lineHeight: 1.5, padding: '1px 6px', borderRadius: 6,
        background: 'rgba(127,127,127,0.10)', maxWidth: '62%', textAlign: 'right',
        overflowWrap: 'anywhere', flexShrink: 0,
      },
      metaLine: { display: 'grid', gridTemplateColumns: '56px minmax(0, 1fr)', gap: 8, alignItems: 'baseline' },
      metaLabel: { fontSize: 11, color: colors.muted, letterSpacing: '0.02em' },
      metaValue: { fontSize: 12.5, lineHeight: 1.5, overflowWrap: 'anywhere' },
      rules: { margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, lineHeight: 1.5 },
      installName: { fontFamily: mono, fontSize: 12, fontWeight: 600 },
      empty: {
        border: `1px dashed ${colors.line}`, borderRadius: 10, padding: 12,
        fontSize: 13, color: colors.muted, lineHeight: 1.5,
      },
    };

    function text(value) {
      return value == null ? '' : String(value).trim();
    }

    function str(value, fallback) {
      return typeof value === 'string' && value.trim() !== '' ? value : fallback;
    }

    // ---- YAML: подмножество под схему конфига ---------------------------------

    function yamlScalar(value) {
      const s = String(value ?? '');
      const plain = s !== '' &&
        !/^\s|\s$/.test(s) &&
        !/^[-?:,[\]{}#&*!|>'"%@`]/.test(s) &&
        !/[#]/.test(s) &&
        !/[\n\r]/.test(s) &&
        !/: |:$|\s#/.test(s) &&
        !/^(?:true|false|null|~|[-+]?(?:\d+(?:\.\d+)?|\.\d+))$/i.test(s);
      if (plain) return s;
      return `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n')}"`;
    }

    function toYaml(cfg) {
      const value = readValue(cfg);
      const out = [`header: ${yamlScalar(value.header)}`];
      out.push('rules:');
      if (value.rules.length === 0) out[out.length - 1] = 'rules: []';
      for (const rule of value.rules) out.push(`  - ${yamlScalar(rule)}`);
      out.push('domains:');
      if (value.domains.length === 0) out[out.length - 1] = 'domains: []';
      for (const row of value.domains) {
        out.push(`  - domain: ${yamlScalar(row.domain)}`);
        out.push(`    tool: ${yamlScalar(row.tool)}`);
        out.push(`    fallback: ${yamlScalar(row.fallback)}`);
        out.push(`    when: ${yamlScalar(row.when)}`);
      }
      out.push('nix:');
      for (const key of NIX_KEYS) out.push(`  ${key}: ${yamlScalar(value.nix[key])}`);
      out.push('install:');
      if (value.install.length === 0) out[out.length - 1] = 'install: []';
      for (const row of value.install) {
        out.push(`  - name: ${yamlScalar(row.name)}`);
        out.push(`    how: ${yamlScalar(row.how)}`);
      }
      return `${out.join('\n')}\n`;
    }

    class YamlError extends Error {}

    function stripComment(line) {
      let quote = null;
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (quote) {
          if (quote === '"' && ch === '\\') { i += 1; continue; }
          if (ch === quote) quote = null;
          continue;
        }
        if (ch === '"' || ch === "'") { quote = ch; continue; }
        if (ch === '#' && (i === 0 || /\s/.test(line[i - 1]))) return line.slice(0, i);
      }
      return line;
    }

    function indentOf(line) {
      return line.length - line.trimStart().length;
    }

    function parseScalar(raw, lineNo) {
      const s = raw.trim();
      if (s === '') return '';
      if (s[0] === '"') {
        if (!s.endsWith('"') || s.length < 2) throw new YamlError(`строка ${lineNo}: незакрытая двойная кавычка`);
        return s.slice(1, -1)
          .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
          .replace(/\\(["\\nt])/g, (_, ch) => (ch === 'n' ? '\n' : ch === 't' ? '\t' : ch));
      }
      if (s[0] === "'") {
        if (!s.endsWith("'") || s.length < 2) throw new YamlError(`строка ${lineNo}: незакрытая одинарная кавычка`);
        return s.slice(1, -1).replace(/''/g, "'");
      }
      if (/^[[{]/.test(s)) throw new YamlError(`строка ${lineNo}: flow-коллекции не поддерживаются — пишите блочным YAML`);
      return s;
    }

    function splitKey(piece, lineNo) {
      const idx = piece.indexOf(':');
      if (idx <= 0) throw new YamlError(`строка ${lineNo}: ожидалось «ключ: значение»`);
      const key = piece.slice(0, idx).trim();
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) throw new YamlError(`строка ${lineNo}: недопустимый ключ «${key}»`);
      return [key, piece.slice(idx + 1)];
    }

    function parseYaml(source) {
      const lines = String(source ?? '').split(/\r?\n/);
      const state = { header: undefined, rules: [], domains: [], nix: {}, install: [] };
      let seen = 0;
      let i = 0;
      const nextContent = () => {
        while (i < lines.length) {
          const line = stripComment(lines[i]);
          if (line.trim() !== '') return line;
          i += 1;
        }
        return null;
      };

      while (i < lines.length) {
        const line = nextContent();
        if (line === null) break;
        const lineNo = i + 1;
        const indent = indentOf(line);
        if (indent !== 0) throw new YamlError(`строка ${lineNo}: неожиданный отступ`);
        const [key, rest] = splitKey(line.trim(), lineNo);
        seen += 1;
        i += 1;

        if (key === 'header') {
          state.header = parseScalar(rest, lineNo);
          continue;
        }
        if (key === 'order') {
          // order живёт в профиле, а не в config плагина: принимаем строку, но не сохраняем.
          parseScalar(rest, lineNo);
          continue;
        }
        if (key === 'rules' || key === 'domains' || key === 'install' || key === 'nix') {
          if (rest.trim() !== '') {
            if (rest.trim() === '[]' && key !== 'nix') continue;
            throw new YamlError(`строка ${lineNo}: для «${key}» ожидался блок с отступом или []`);
          }
          if (key === 'nix') {
            while (i < lines.length) {
              const inner = nextContent();
              if (inner === null) break;
              if (indentOf(inner) === 0) break;
              const innerNo = i + 1;
              const [nixKey, nixRest] = splitKey(inner.trim(), innerNo);
              if (!NIX_KEYS.includes(nixKey)) throw new YamlError(`строка ${innerNo}: неизвестный ключ nix «${nixKey}»`);
              state.nix[nixKey] = parseScalar(nixRest, innerNo);
              i += 1;
            }
            continue;
          }
          const allowed = key === 'rules' ? null : key === 'domains' ? DOMAIN_KEYS : INSTALL_KEYS;
          while (i < lines.length) {
            const inner = nextContent();
            if (inner === null) break;
            const innerNo = i + 1;
            if (indentOf(inner) === 0) break;
            const itemText = inner.trim();
            if (!itemText.startsWith('-')) throw new YamlError(`строка ${innerNo}: ожидался элемент списка «- …»`);
            const body = itemText.slice(1).trim();
            i += 1;
            if (key === 'rules') {
              state.rules.push(parseScalar(body, innerNo));
              continue;
            }
            const item = {};
            if (body !== '') {
              const [field, fieldRest] = splitKey(body, innerNo);
              if (!allowed.includes(field)) throw new YamlError(`строка ${innerNo}: неизвестное поле «${field}»`);
              item[field] = parseScalar(fieldRest, innerNo);
            }
            while (i < lines.length) {
              const cont = nextContent();
              if (cont === null) break;
              const contNo = i + 1;
              if (indentOf(cont) <= indent) break;
              if (cont.trim().startsWith('-')) break;
              const [field, fieldRest] = splitKey(cont.trim(), contNo);
              if (!allowed.includes(field)) throw new YamlError(`строка ${contNo}: неизвестное поле «${field}»`);
              item[field] = parseScalar(fieldRest, contNo);
              i += 1;
            }
            (key === 'domains' ? state.domains : state.install).push(item);
          }
          continue;
        }
        throw new YamlError(`строка ${lineNo}: неизвестный ключ «${key}»`);
      }
      if (seen === 0) throw new YamlError('пустой YAML: ожидались header, domains и остальные ключи');
      return state;
    }

    // ---- Рендер: зеркало lib/render.js ---------------------------------------

    function cell(value) {
      return String(value ?? '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ').trim();
    }

    function readValue(value) {
      const v = value && typeof value === 'object' ? value : {};
      const domains = Array.isArray(v.domains) ? v.domains : [];
      const install = Array.isArray(v.install) ? v.install : [];
      const rules = Array.isArray(v.rules) ? v.rules : [];
      const nix = v.nix && typeof v.nix === 'object' ? v.nix : {};
      return {
        header: str(v.header, DEFAULT_HEADER),
        rules: rules.map(text).filter(Boolean),
        domains: domains.map((row) => ({
          domain: text(row?.domain),
          tool: text(row?.tool),
          fallback: text(row?.fallback) || '—',
          when: text(row?.when),
        })).filter((row) => row.domain && row.tool),
        nix: {
          shell: text(nix.shell),
          oneoff: text(nix.oneoff),
          persistent: text(nix.persistent),
          rule: text(nix.rule),
        },
        install: install.map((row) => ({ name: text(row?.name), how: text(row?.how) }))
          .filter((row) => row.name && row.how),
      };
    }

    function renderText(cfg) {
      const value = readValue(cfg);
      const lines = [`## ${value.header}`, '', 'Один домен — один инструмент; fallback называть явно.'];
      if (value.domains.length) {
        lines.push('', '| Домен | Инструмент | Fallback | Когда |', '| --- | --- | --- | --- |');
        for (const row of value.domains) {
          lines.push(`| ${cell(row.domain)} | ${cell(row.tool)} | ${cell(row.fallback)} | ${cell(row.when)} |`);
        }
      } else {
        lines.push('', '> Таблица доменов пуста: заполните Settings → Инструменты.');
      }
      if (value.nix.shell) {
        lines.push('', `Nix: разово \`${value.nix.shell}\`, постоянно — \`${value.nix.persistent}\`.`);
      }
      if (value.rules.length) {
        lines.push('', 'Правила:');
        for (const rule of value.rules) lines.push(`- ${rule}`);
      }
      return lines.join('\n');
    }

    // ---- Рендер секции для просмотра ------------------------------------------

    function renderSection(value) {
      const nodes = [
        h('h2', { key: 'title', style: styles.viewTitle }, value.header),
        h('p', { key: 'intro', style: styles.viewIntro },
          'Один домен — один инструмент; fallback называть явно.'),
        h('div', { key: 'domains-head', style: styles.sectionHead },
          'Домены',
          h('span', { style: styles.count }, `· ${value.domains.length}`)),
      ];

      if (value.domains.length === 0) {
        nodes.push(h('div', { key: 'domains-empty', style: styles.empty },
          'Таблица доменов пуста. Заполните её в режиме «Редактирование» или сбросьте значения.'));
      } else {
        nodes.push(h('div', { key: 'domains-list', style: styles.domainList },
          value.domains.map((row, index) => h('div', { key: `d${index}`, style: styles.domainCard },
            h('div', { style: styles.domainHead },
              h('span', { style: styles.domainName }, row.domain),
              h('code', { style: styles.toolChip, title: row.tool }, row.tool)),
            h('div', { style: styles.metaLine },
              h('span', { style: styles.metaLabel }, 'fallback'),
              h('span', { style: styles.metaValue }, row.fallback)),
            h('div', { style: styles.metaLine },
              h('span', { style: styles.metaLabel }, 'когда'),
              h('span', { style: styles.metaValue }, row.when || '—'))))));
      }

      if (value.nix.shell || value.nix.oneoff || value.nix.persistent || value.nix.rule) {
        nodes.push(h('div', { key: 'nix-head', style: styles.sectionHead }, 'Nix'));
        const nixRows = [
          ['разово', value.nix.shell],
          ['пакет', value.nix.oneoff],
          ['постоянно', value.nix.persistent],
          ['правило', value.nix.rule],
        ].filter(([, textValue]) => textValue);
        nodes.push(h('div', { key: 'nix', style: { display: 'flex', flexDirection: 'column', gap: 6 } },
          nixRows.map(([label, textValue]) => h('div', { key: label, style: styles.nixRow },
            h('span', { style: styles.nixLabel }, label),
            h('code', { style: styles.nixCode }, textValue)))));
      }

      if (value.rules.length) {
        nodes.push(h('div', { key: 'rules-head', style: styles.sectionHead },
          'Правила',
          h('span', { style: styles.count }, `· ${value.rules.length}`)));
        nodes.push(h('ol', { key: 'rules', style: styles.rules },
          value.rules.map((rule, index) => h('li', { key: `r${index}` }, rule))));
      }

      if (value.install.length) {
        nodes.push(h('div', { key: 'install-head', style: styles.sectionHead },
          'Установка',
          h('span', { style: styles.count }, `· ${value.install.length}`)));
        nodes.push(h('div', { key: 'install', style: { display: 'flex', flexDirection: 'column', gap: 8 } },
          value.install.map((row, index) => h('div', {
            key: `i${index}`,
            style: { display: 'grid', gridTemplateColumns: '150px minmax(0, 1fr)', gap: 10, alignItems: 'baseline' },
          },
          h('span', { style: styles.installName }, row.name),
          h('span', { style: { fontSize: 13, lineHeight: 1.5, overflowWrap: 'anywhere' } }, row.how)))));
      }

      return nodes;
    }

    // ---- Валидация и запись ---------------------------------------------------

    function validate(d) {
      if (!d.header.trim()) return 'Заголовок секции не может быть пустым.';
      if (d.domains.length === 0) return 'Нужен хотя бы один домен: без него агент не получит маршрутов.';
      for (let i = 0; i < d.domains.length; i += 1) {
        if (!d.domains[i].domain.trim()) return `Домен в строке ${i + 1} пустой.`;
        if (!d.domains[i].tool.trim()) return `Инструмент в строке ${i + 1} пустой.`;
      }
      if (d.rules.some((rule) => !rule.trim())) return 'Правило не может быть пустым.';
      for (let i = 0; i < d.install.length; i += 1) {
        if (!d.install[i].name.trim() || !d.install[i].how.trim()) return `Инструкция установки ${i + 1}: заполните оба поля.`;
      }
      return '';
    }

    function toOps(d) {
      return [
        { op: 'set', path: ['header'], value: d.header.trim() },
        { op: 'set', path: ['rules'], value: d.rules.map((r) => r.trim()).filter(Boolean) },
        {
          op: 'set', path: ['domains'],
          value: d.domains.map((r) => ({
            domain: r.domain.trim(), tool: r.tool.trim(),
            fallback: r.fallback.trim() || '—', when: r.when.trim(),
          })),
        },
        {
          op: 'set', path: ['nix'],
          value: {
            shell: d.nix.shell.trim(), oneoff: d.nix.oneoff.trim(),
            persistent: d.nix.persistent.trim(), rule: d.nix.rule.trim(),
          },
        },
        {
          op: 'set', path: ['install'],
          value: d.install.map((r) => ({ name: r.name.trim(), how: r.how.trim() })),
        },
      ];
    }

    // ---- Страница -------------------------------------------------------------

    function ConfigPage(props) {
      const form = props.form;
      const subscribe = React.useCallback((notify) => form.subscribe(notify), [form]);
      const read = React.useCallback(() => form.getSnapshot(), [form]);
      const snapshot = React.useSyncExternalStore(subscribe, read, read);

      const [yaml, setYaml] = React.useState(() => toYaml(readValue(snapshot.value)));
      const [base, setBase] = React.useState(() => toYaml(readValue(snapshot.value)));
      const [mode, setMode] = React.useState('view');
      const [saving, setSaving] = React.useState(false);
      const [error, setError] = React.useState('');
      const [notice, setNotice] = React.useState('');
      const forceSync = React.useRef(false);
      const [probe, setProbe] = React.useState(null);
      const [probing, setProbing] = React.useState(false);

      React.useEffect(() => {
        if (snapshot.status !== 'ready') return;
        const nextYaml = toYaml(readValue(snapshot.value));
        if (forceSync.current || yaml === base) setYaml(nextYaml);
        forceSync.current = false;
        setBase(nextYaml);
        // yaml/base намеренно не в deps: иначе эффект зациклится на своём setYaml.
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [snapshot.status, snapshot.revision]);

      const parsed = React.useMemo(() => {
        try {
          return { ok: true, value: readValue(parseYaml(yaml)) };
        } catch (e) {
          return { ok: false, error: String(e?.message ?? e) };
        }
      }, [yaml]);

      if (snapshot.status === 'unavailable') {
        return h('p', { style: styles.err }, 'Профиль не публикует секцию toolmap.');
      }
      if (snapshot.status === 'loading') {
        return h('p', { style: styles.muted }, 'Чтение настроек…');
      }

      const dirty = yaml !== base;
      const invalid = parsed.ok ? validate(parsed.value) : '';
      const locked = saving || !snapshot.writable;

      const save = async () => {
        if (locked || !parsed.ok) return;
        const problem = validate(parsed.value);
        if (problem) { setError(problem); return; }
        setSaving(true); setError(''); setNotice('');
        try {
          const ok = await form.mutate(toOps(parsed.value));
          if (!ok) { setError('Хост отклонил конфиг: проверьте значения.'); return; }
          forceSync.current = true;
          setNotice('Сохранено: агент получит обновлённый манифест на следующем шаге.');
        } catch (e) {
          setError(String(e?.message ?? e));
        } finally {
          setSaving(false);
        }
      };

      const reset = async () => {
        if (locked) return;
        setSaving(true); setError(''); setNotice('');
        try {
          forceSync.current = true;
          const ok = await form.mutate(FIELDS.map((field) => ({ op: 'unset', path: [field] })));
          if (!ok) { setError('Хост не сбросил значения.'); return; }
          setNotice('Вернулись заводские значения из плагина.');
        } catch (e) {
          setError(String(e?.message ?? e));
        } finally {
          setSaving(false);
        }
      };

      // Спрашиваем хост, а не свой рендер: доказательством считается только
      // настоящая сборка системного промпта.
      const runProbe = async () => {
        setProbing(true); setProbe(null);
        try {
          const res = await fetch('/toolmap/probe', { headers: { accept: 'application/json' } });
          const data = await res.json();
          if (!data || data.ok !== true) {
            setProbe({ ok: false, describe: data?.error ?? `Хост ответил HTTP ${res.status}.` });
          } else {
            setProbe({ ok: true, present: data.present, describe: data.describe });
          }
        } catch (e) {
          setProbe({ ok: false, describe: `Проба не дошла до хоста: ${String(e?.message ?? e)}` });
        } finally {
          setProbing(false);
        }
      };

      const tab = (id, label) => h('button', {
        type: 'button',
        style: mode === id ? styles.tabActive : styles.tab,
        'aria-pressed': mode === id,
        onClick: () => { setError(''); setNotice(''); setMode(id); },
      }, label);

      const body = mode === 'view'
        ? (parsed.ok
          ? h('article', { style: { display: 'flex', flexDirection: 'column', gap: 10 }, 'aria-label': 'Рендер манифеста' },
            renderSection(parsed.value))
          : h('p', { style: styles.err, role: 'alert' }, `YAML не разобран: ${parsed.error}`))
        : h('textarea', {
          style: styles.textarea,
          value: yaml,
          spellCheck: false,
          disabled: !snapshot.writable,
          'aria-label': 'YAML конфига',
          onChange: (e) => { setYaml(e.target.value); setError(''); setNotice(''); },
        });

      return h('div', { style: styles.root },
        h('div', { style: styles.card },
          h('div', { style: styles.row },
            tab('view', 'Просмотр'),
            tab('edit', 'Редактирование'),
            h('button', {
              type: 'button', style: styles.btn, disabled: probing, onClick: runProbe,
            }, probing ? 'Проверка…' : 'Проверить в промпте'),
            h('span', { style: { flex: 1 } }),
            h('span', { style: styles.badge }, dirty ? 'не сохранено' : 'сохранено'),
            h('button', { type: 'button', style: styles.btn, disabled: locked, onClick: reset }, 'Сбросить'),
            h('button', {
              type: 'button', style: styles.primary,
              disabled: locked || mode !== 'edit' || !dirty || !parsed.ok,
              onClick: save,
            }, saving ? 'Сохранение…' : 'Сохранить')),
          mode === 'edit'
            ? h('p', { style: styles.muted },
              'YAML конфига плагина. Правки применяются к следующему шагу, перезапуск не нужен.')
            : null,
          body,
          probe ? h('p', {
            style: probe.ok && probe.present ? styles.ok : styles.err,
            role: 'status',
          }, probe.describe) : null,
          mode === 'edit' && !parsed.ok ? h('p', { style: styles.err, role: 'alert' }, parsed.error) : null,
          invalid && dirty && parsed.ok ? h('p', { style: styles.err, role: 'alert' }, invalid) : null,
          error ? h('p', { style: styles.err, role: 'alert' }, error) : null,
          notice ? h('p', { style: styles.ok }, notice) : null,
          !snapshot.writable ? h('p', { style: styles.muted }, 'Документ конфигурации только для чтения.') : null));
    }

    function AgentCoreIcon(props) {
      const size = props.size ?? 16;
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true, focusable: false },
        h('path', { d: 'M2.5 4h11M2.5 8h11M2.5 12h11', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }),
        h('circle', { cx: 6, cy: 4, r: 1.6, fill: 'currentColor' }),
        h('circle', { cx: 10.5, cy: 8, r: 1.6, fill: 'currentColor' }),
        h('circle', { cx: 5, cy: 12, r: 1.6, fill: 'currentColor' }));
    }

    return {
      inject: ['slots', 'configForms'],
      apply(ctx) {
        ctx.effect(() => ctx.configForms.whileServed([PKG], () => {
          const disposeSection = ctx.slots.inject('settings.section', () => ctx.slots.register({
            name: 'settings.section', id: 'toolmap', order: 14, label: 'Инструменты',
            inject: () => ({ form: ctx.configForms.get(PKG) }),
          }, ConfigPage));
          const disposeIcon = ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
            name: 'settings.section.icon', id: 'toolmap', order: 14, label: 'Инструменты',
          }, AgentCoreIcon));
          return () => {
            disposeIcon();
            disposeSection();
          };
        }), 'dsh-toolmap:settings');
      },
      __test: { parseYaml, toYaml, readValue, renderText, validate },
    };
  },
});
