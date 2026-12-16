// Factory defaults for the manifest. Single source: schema defaults, TOOLS.md
// and selftest all read from here. User changes live in the profile config
// (Settings → Tools → ToolMap), not in this file.

export const DEFAULT_HEADER = 'Tooling manifest'

export const DEFAULT_RULES = [
  'One domain, one tool. Name the fallback explicitly: "X unavailable → Y (reason)".',
  'A tool that is unavailable or unverified is reported as unverified; never invent a result.',
  'A new global tool goes through the project ADR, not ad hoc.',
  'A skill may override a manifest row for its own task.',
  'Formatting: run the project formatter first (prettier, ruff, shfmt, gofmt, rustfmt, clang-format, including NixOS-installed binaries); use lsp_format only when the project has no formatter.',
]

export const DEFAULT_DOMAINS = [
  { domain: 'Web search', tool: 'mcp__open-websearch__search', fallback: 'web_fetch → markitdown', when: 'new fact, version, API, documentation' },
  { domain: 'URL / PDF / DOCX → md', tool: 'mcp__markitdown__convert_to_markdown', fallback: 'web_fetch + read', when: 'page, document, report' },
  { domain: 'Browser', tool: 'mcp__playwright__browser_*', fallback: 'mcp__agent-desktop__* (accessibility tree)', when: 'click, JS rendering, session' },
  { domain: 'Image vision', tool: 'readimage', fallback: 'modlens_readimage', when: 'screenshot, diagram, photo: built-in first, then modlens' },
  { domain: 'Desktop GUI', tool: 'mcp__agent-desktop__*', fallback: 'mcp__playwright__browser_* (if web)', when: 'native window, accessibility tree' },
  { domain: 'Files', tool: 'read / write_tool / edit_tool', fallback: 'bash — binary or bulk only', when: 'edit code and text' },
  { domain: 'Code search', tool: 'glob_tool / grep_tool', fallback: 'bash rg if grep is unavailable', when: 'find a file or line' },
  { domain: 'Commands and processes', tool: 'bash', fallback: 'jobs for background work', when: 'build, test, git, system utilities' },
  { domain: 'Stack rules', tool: 'skill_tool', fallback: 'mcp__open-websearch__search + official docs', when: 'framework API, language discipline' },
  { domain: 'Office documents', tool: 'mcp__officecli__officecli', fallback: 'mcp__markitdown__convert_to_markdown', when: 'docx, xlsx, pptx' },
  { domain: 'LSP', tool: 'lsp_* (if enabled)', fallback: 'bash <compiler> --check', when: 'diagnostics, symbols, format' },
  { domain: 'Formatting', tool: 'project formatter (prettier / ruff / shfmt / …)', fallback: 'lsp_format', when: 'code style; project config and CI win' },
  { domain: 'Subagent', tool: 'subagent', fallback: 'do it yourself if ≤3 steps', when: '>5 sources, independent workstream' },
  { domain: 'Multi-round goal', tool: 'create_goal / update_goal', fallback: 'todo_write', when: 'work spans more than one answer' },
  { domain: 'Plan', tool: 'todo_write', fallback: '—', when: '≥3 steps, visible progress needed' },
]

export const DEFAULT_NIX = {
  shell: 'nix shell nixpkgs#{dnsutils,inetutils,openssl,mihomo,nmap,mtr}',
  oneoff: 'nix run nixpkgs#<pkg> -- <args>',
  persistent: 'add the package to ~/.config/nixos-config → ch && ch --full',
  rule: 'One-off tools via nix shell; permanent tools in the NixOS config, never ad hoc.',
}

export const DEFAULT_INSTALL = [
  { name: 'MCP server', how: 'insert row in profiles/<profile>/cordis.patch.yml, then restart dsh' },
  { name: 'CLI package', how: 'nix shell nixpkgs#<pkg> (one-off) or add to ~/.config/nixos-config (permanent)' },
  { name: 'DSH plugin', how: 'add a bundle to the profile via plugin_manager install_bundle (file:/path or npm package)' },
]

export function defaultConfig() {
  return {
    header: DEFAULT_HEADER,
    rules: [...DEFAULT_RULES],
    domains: DEFAULT_DOMAINS.map((row) => ({ ...row })),
    nix: { ...DEFAULT_NIX },
    install: DEFAULT_INSTALL.map((row) => ({ ...row })),
  }
}
