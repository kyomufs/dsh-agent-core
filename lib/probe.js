// Proof that the section reached system-prompt assembly.
// Called by the host on GET /toolmap/probe: the assembly is real, uncached and
// unmodified, so the answer is evidence, not a repeat of our own text.
// Pure functions: the assembly is passed in, so tests do not start a host.

export const SECTION = 'toolmap:manifest'

export function probeAssembly(sections, name = SECTION) {
  const list = Array.isArray(sections) ? sections : []
  const total = list.length
  const totalChars = list.reduce((sum, item) => sum + String(item?.text ?? '').length, 0)
  const at = list.findIndex((item) => item && item.name === name)
  if (at < 0) {
    // One section without our name means the preset's complete prompt replaced
    // every other section.
    return { present: false, frozenByComplete: total === 1, position: 0, total, chars: 0, totalChars }
  }
  const chars = String(list[at]?.text ?? '').length
  return { present: true, frozenByComplete: false, position: at + 1, total, chars, totalChars }
}

export function describeProbe(result) {
  if (result?.present) {
    const share = result.totalChars > 0 ? Math.round((result.chars / result.totalChars) * 100) : 0
    if (result.chars === 0) return `Section is present but empty: position ${result.position} of ${result.total}.`
    return `Section present: ${result.chars} chars, ${share}% of prompt text, position ${result.position} of ${result.total}.`
  }
  if (result?.frozenByComplete) {
    return 'Section missing: prompt assembled from one section with complete: true — it displaced the rest.'
  }
  return `Section missing: assembly of ${result?.total ?? 0} sections ran without ${SECTION}.`
}

export const PROBE_PATH = '/toolmap/probe'
