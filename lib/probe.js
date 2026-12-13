// Проверка, что секция дошла до сборки системного промпта.
// Вызывается хостом по GET /toolmap/probe: сборка настоящая, без правок и
// без кеша, поэтому ответ — доказательство, а не повтор нашего же текста.
// Чистые функции: сборка приходит аргументом, тест не поднимает хост.

export const SECTION = 'toolmap:manifest'

export function probeAssembly(sections, name = SECTION) {
  const list = Array.isArray(sections) ? sections : []
  const total = list.length
  const totalChars = list.reduce((sum, item) => sum + String(item?.text ?? '').length, 0)
  const at = list.findIndex((item) => item && item.name === name)
  if (at < 0) {
    // Одна секция без нашего имени — признак того, что собрание свернул
    // complete-промпт пресета: он заменяет собой все остальные секции.
    return { present: false, frozenByComplete: total === 1, position: 0, total, chars: 0, totalChars }
  }
  const chars = String(list[at]?.text ?? '').length
  return { present: true, frozenByComplete: false, position: at + 1, total, chars, totalChars }
}

export function describeProbe(result) {
  if (result?.present) {
    const share = result.totalChars > 0 ? Math.round((result.chars / result.totalChars) * 100) : 0
    if (result.chars === 0) return `Секция в сборке есть, но текст пустой: позиция ${result.position} из ${result.total}.`
    return `Секция в сборке: ${result.chars} симв., ${share}% текста промпта, позиция ${result.position} из ${result.total}.`
  }
  if (result?.frozenByComplete) {
    return 'Секции нет: промпт собран из одной секции с complete: true — она вытеснила остальные.'
  }
  return `Секции нет: сборка из ${result?.total ?? 0} секций прошла без ${SECTION}.`
}

export const PROBE_PATH = '/toolmap/probe'
