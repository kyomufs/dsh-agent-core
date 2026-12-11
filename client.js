// Страница Settings → Инструменты для dsh-agent-core: таблица маршрутов
// «домен → инструмент», правила, nix и способы установки. Значения пишутся
// в конфиг профиля через ConfigForms; секция промпта читает их на лету.
window.__ModuleLoader__.load({
  id: 'dsh-agent-core',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const PKG = 'agent-core';
    const FIELDS = ['header', 'rules', 'domains', 'nix', 'install'];

    const colors = {
      text: 'var(--dsw-alias-label-primary, #111827)',
      muted: 'var(--dsw-alias-label-secondary, #6b7280)',
      line: 'var(--dsw-alias-settings-card-stroke, #e5e7eb)',
      card: 'var(--dsw-alias-settings-card-fill, transparent)',
      accent: 'var(--dsw-alias-accent-fill, #2563eb)',
      danger: 'var(--dsw-alias-danger-fill, #dc2626)',
    };

    const inputStyle = {
      padding: '6px 8px', borderRadius: 8, fontSize: 13,
      border: `1px solid ${colors.line}`, background: 'transparent',
      color: colors.text, width: '100%', boxSizing: 'border-box',
      fontFamily: 'inherit',
    };

    const styles = {
      root: { display: 'flex', flexDirection: 'column', gap: 16, color: colors.text },
      title: { fontSize: 18, margin: 0 },
      card: {
        border: `1px solid ${colors.line}`, background: colors.card, borderRadius: 12,
        padding: 16, display: 'flex', flexDirection: 'column', gap: 10,
      },
      row: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
      field: { display: 'flex', flexDirection: 'column', gap: 4, flex: 1, minWidth: 140 },
      label: { fontSize: 12, color: colors.muted },
      table: { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
      th: { textAlign: 'left', fontSize: 12, color: colors.muted, fontWeight: 500, padding: '4px 6px' },
      td: { padding: '4px 6px', verticalAlign: 'middle' },
      btn: {
        padding: '6px 10px', borderRadius: 8, cursor: 'pointer', fontSize: 13,
        border: `1px solid ${colors.line}`, background: 'transparent', color: colors.text,
      },
      primary: {
        padding: '7px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 13,
        border: `1px solid ${colors.accent}`, background: colors.accent, color: '#fff',
      },
      iconBtn: {
        padding: '2px 6px', borderRadius: 6, cursor: 'pointer', fontSize: 12, lineHeight: 1.4,
        border: `1px solid ${colors.line}`, background: 'transparent', color: colors.text,
      },
      muted: { color: colors.muted, fontSize: 12, margin: 0 },
      err: { color: colors.danger, fontSize: 12, margin: 0 },
      ok: { color: colors.accent, fontSize: 12, margin: 0 },
      badge: {
        fontSize: 11, padding: '2px 8px', borderRadius: 999,
        border: `1px solid ${colors.line}`, color: colors.muted,
      },
    };

    function str(value, fallback) {
      return typeof value === 'string' && value.trim() !== '' ? value : fallback;
    }

    function readValue(value) {
      const v = value && typeof value === 'object' ? value : {};
      const domains = Array.isArray(v.domains) ? v.domains : [];
      const install = Array.isArray(v.install) ? v.install : [];
      const rules = Array.isArray(v.rules) ? v.rules : [];
      const nix = v.nix && typeof v.nix === 'object' ? v.nix : {};
      return {
        header: str(v.header, 'Инструментарий (единый манифест)'),
        rules: rules.filter((r) => typeof r === 'string'),
        domains: domains.map((r) => ({
          domain: String(r?.domain ?? ''),
          tool: String(r?.tool ?? ''),
          fallback: str(r?.fallback, '—'),
          when: String(r?.when ?? ''),
        })),
        nix: {
          shell: String(nix.shell ?? ''),
          oneoff: String(nix.oneoff ?? ''),
          persistent: String(nix.persistent ?? ''),
          rule: String(nix.rule ?? ''),
        },
        install: install.map((r) => ({ name: String(r?.name ?? ''), how: String(r?.how ?? '') })),
      };
    }

    function validate(d) {
      if (!d.header.trim()) return 'Заголовок секции не может быть пустым.';
      if (d.domains.length === 0) return 'Нужен хотя бы один домен: без него агент не получит маршрутов.';
      for (let i = 0; i < d.domains.length; i++) {
        if (!d.domains[i].domain.trim()) return `Домен в строке ${i + 1} пустой.`;
        if (!d.domains[i].tool.trim()) return `Инструмент в строке ${i + 1} пустой.`;
      }
      if (d.rules.some((r) => !r.trim())) return 'Правило не может быть пустым.';
      for (let i = 0; i < d.install.length; i++) {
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

    function ConfigPage(props) {
      const form = props.form;
      const subscribe = React.useCallback((notify) => form.subscribe(notify), [form]);
      const read = React.useCallback(() => form.getSnapshot(), [form]);
      const snapshot = React.useSyncExternalStore(subscribe, read, read);

      const [draft, setDraft] = React.useState(() => readValue(snapshot.value));
      const [base, setBase] = React.useState(() => JSON.stringify(readValue(snapshot.value)));
      const [saving, setSaving] = React.useState(false);
      const [error, setError] = React.useState('');
      const [notice, setNotice] = React.useState('');
      const forceSync = React.useRef(false);

      React.useEffect(() => {
        if (snapshot.status !== 'ready') return;
        const next = readValue(snapshot.value);
        const nextJson = JSON.stringify(next);
        const fresh = forceSync.current || JSON.stringify(draft) === base;
        forceSync.current = false;
        if (fresh) setDraft(next);
        setBase(nextJson);
        // draft/base намеренно не в deps: иначе эффект зациклится на своём setDraft.
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [snapshot.status, snapshot.revision]);

      if (snapshot.status === 'unavailable') {
        return h('p', { style: styles.err }, 'Профиль не публикует секцию agent-core.');
      }
      if (snapshot.status === 'loading') {
        return h('p', { style: styles.muted }, 'Чтение настроек…');
      }

      const dirty = JSON.stringify(draft) !== base;
      const invalid = validate(draft);
      const locked = saving || !snapshot.writable;

      const apply = (next) => {
        setError('');
        setNotice('');
        setDraft(next);
      };

      const save = async () => {
        if (locked) return;
        const problem = validate(draft);
        if (problem) { setError(problem); return; }
        setSaving(true); setError(''); setNotice('');
        try {
          const ok = await form.mutate(toOps(draft));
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

      const setDomain = (i, key, value) => apply({
        ...draft,
        domains: draft.domains.map((r, j) => (j === i ? { ...r, [key]: value } : r)),
      });
      const addDomain = () => apply({
        ...draft,
        domains: [...draft.domains, { domain: '', tool: '', fallback: '—', when: '' }],
      });
      const removeDomain = (i) => apply({
        ...draft,
        domains: draft.domains.filter((_, j) => j !== i),
      });
      const moveDomain = (i, delta) => {
        const j = i + delta;
        if (j < 0 || j >= draft.domains.length) return;
        const rows = draft.domains.slice();
        const tmp = rows[i];
        rows[i] = rows[j];
        rows[j] = tmp;
        apply({ ...draft, domains: rows });
      };
      const setInstall = (i, key, value) => apply({
        ...draft,
        install: draft.install.map((r, j) => (j === i ? { ...r, [key]: value } : r)),
      });
      const addInstall = () => apply({ ...draft, install: [...draft.install, { name: '', how: '' }] });
      const removeInstall = (i) => apply({ ...draft, install: draft.install.filter((_, j) => j !== i) });
      const setNix = (key, value) => apply({ ...draft, nix: { ...draft.nix, [key]: value } });

      const textInput = (value, onChange, extra) => h('input', {
        type: 'text', style: { ...inputStyle, ...(extra?.style ?? {}) }, value, disabled: locked,
        'aria-label': extra?.label, placeholder: extra?.placeholder,
        onChange: (e) => onChange(e.target.value),
      });

      const domainRow = (row, i) => h('tr', { key: `domain-${i}` },
        h('td', { style: styles.td }, textInput(row.domain, (v) => setDomain(i, 'domain', v), { label: `Домен ${i + 1}` })),
        h('td', { style: styles.td }, textInput(row.tool, (v) => setDomain(i, 'tool', v), { label: `Инструмент ${i + 1}` })),
        h('td', { style: styles.td }, textInput(row.fallback, (v) => setDomain(i, 'fallback', v), { label: `Fallback ${i + 1}` })),
        h('td', { style: styles.td }, textInput(row.when, (v) => setDomain(i, 'when', v), { label: `Когда ${i + 1}` })),
        h('td', { style: styles.td },
          h('div', { style: styles.row },
            h('button', { type: 'button', style: styles.iconBtn, disabled: locked || i === 0, title: 'Выше', onClick: () => moveDomain(i, -1) }, '↑'),
            h('button', { type: 'button', style: styles.iconBtn, disabled: locked || i === draft.domains.length - 1, title: 'Ниже', onClick: () => moveDomain(i, 1) }, '↓'),
            h('button', { type: 'button', style: styles.iconBtn, disabled: locked, title: 'Удалить', onClick: () => removeDomain(i) }, '×'))));

      const installRow = (row, i) => h('div', { key: `install-${i}`, style: styles.row },
        textInput(row.name, (v) => setInstall(i, 'name', v), { label: `Название ${i + 1}`, style: { flex: '0 0 180px', width: 180 }, placeholder: 'MCP-сервер' }),
        textInput(row.how, (v) => setInstall(i, 'how', v), { label: `Способ ${i + 1}`, style: { flex: 1 } }),
        h('button', { type: 'button', style: styles.iconBtn, disabled: locked, title: 'Удалить', onClick: () => removeInstall(i) }, '×'));

      const nixField = (label, key) => h('label', { style: styles.field },
        h('span', { style: styles.label }, label),
        textInput(draft.nix[key], (v) => setNix(key, v), { label }));

      return h('section', { style: styles.root, 'aria-label': 'agent-core settings' },
        h('div', { style: styles.row },
          h('h2', { style: styles.title }, 'Инструменты'),
          h('span', { style: styles.badge }, 'agent-core'),
          h('span', { style: { flex: 1, display: 'flex', justifyContent: 'flex-end', gap: 8 } },
            h('button', { type: 'button', style: styles.btn, disabled: locked || !dirty, onClick: reset }, 'Сбросить'),
            h('button', { type: 'button', style: styles.primary, disabled: locked || !dirty || Boolean(invalid), onClick: save },
              saving ? 'Сохранение…' : 'Сохранить'))),
        h('p', { style: styles.muted },
          'Таблица попадает в системный промпт каждого агента (секция agent-core:manifest, order 18000). ',
          'Правки применяются к следующему шагу без перезапуска.'),
        h('div', { style: styles.card },
          h('label', { style: styles.field },
            h('span', { style: styles.label }, 'Заголовок секции'),
            textInput(draft.header, (v) => apply({ ...draft, header: v }), { label: 'Заголовок секции' }))),
        h('div', { style: styles.card },
          h('div', { style: styles.row },
            h('span', { style: styles.label }, `Маршруты: ${draft.domains.length}`),
            h('span', { style: { flex: 1 } }),
            h('button', { type: 'button', style: styles.btn, disabled: locked, onClick: addDomain }, '+ домен')),
          h('table', { style: styles.table },
            h('thead', null, h('tr', null,
              h('th', { style: styles.th }, 'Домен'),
              h('th', { style: styles.th }, 'Инструмент'),
              h('th', { style: styles.th }, 'Fallback'),
              h('th', { style: styles.th }, 'Когда'),
              h('th', { style: { ...styles.th, width: 78 } }, ''))),
            h('tbody', null, draft.domains.map(domainRow)))),
        h('div', { style: styles.card },
          h('label', { style: styles.field },
            h('span', { style: styles.label }, 'Правила (по одному в строке)'),
            h('textarea', {
              rows: 5, style: { ...inputStyle, resize: 'vertical' }, value: draft.rules.join('\n'), disabled: locked,
              onChange: (e) => apply({ ...draft, rules: e.target.value.split('\n') }),
            }))),
        h('div', { style: styles.card },
          h('span', { style: styles.label }, 'Nix'),
          h('div', { style: styles.row }, nixField('Разовый набор', 'shell'), nixField('Один пакет', 'oneoff')),
          h('div', { style: styles.row }, nixField('Постоянно', 'persistent'), nixField('Правило', 'rule'))),
        h('div', { style: styles.card },
          h('div', { style: styles.row },
            h('span', { style: styles.label }, `Как ставить прочие инструменты: ${draft.install.length}`),
            h('span', { style: { flex: 1 } }),
            h('button', { type: 'button', style: styles.btn, disabled: locked, onClick: addInstall }, '+ строка')),
          draft.install.map(installRow)),
        invalid && dirty ? h('p', { style: styles.err, role: 'alert' }, invalid) : null,
        error ? h('p', { style: styles.err, role: 'alert' }, error) : null,
        notice ? h('p', { style: styles.ok }, notice) : null,
        !snapshot.writable ? h('p', { style: styles.muted }, 'Документ конфигурации только для чтения.') : null);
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
            name: 'settings.section', id: 'agent-core', order: 14, label: 'Инструменты',
            inject: () => ({ form: ctx.configForms.get(PKG) }),
          }, ConfigPage));
          const disposeIcon = ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
            name: 'settings.section.icon', id: 'agent-core', order: 14, label: 'Инструменты',
          }, AgentCoreIcon));
          return () => {
            disposeIcon();
            disposeSection();
          };
        }), 'dsh-agent-core:settings');
      },
    };
  },
});
