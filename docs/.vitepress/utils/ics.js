// Exportação do calendário litúrgico em formato iCalendar (RFC 5545).

// Em TEXT do iCalendar, barra invertida, quebra de linha, vírgula e ponto e vírgula
// precisam de escape; sem isso títulos como "Santa Gertrudes, a Grande" quebram em alguns clientes.
export const escaparIcs = (valor) =>
  String(valor ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/([,;])/g, '\\$1')

const dois = (n) => String(n).padStart(2, '0')

// `eventos` deve trazer { title, month, day, url }; `month` é zero-based, como em Date.
export function gerarIcs(eventos) {
  const linhas = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Santos e Beatos//PT',
    'X-WR-CALNAME:Santos e Beatos'
  ]
  const vistos = new Set()
  for (const e of eventos) {
    const data = `2025${dois(e.month + 1)}${dois(e.day)}`
    let chave = String(e.url || e.title).replace(/^https?:\/\/[^/]+/, '')
    // A segunda festa do mesmo santo precisa de outro UID; senão a agenda troca uma pela outra.
    if (vistos.has(chave)) chave += `-${data.slice(4)}`
    vistos.add(chave)
    const uid = `${chave.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '')}@santos-e-beatos`
    linhas.push(
      'BEGIN:VEVENT',
      `UID:${escaparIcs(uid)}`,
      'DTSTAMP:20250101T000000Z',
      `DTSTART;VALUE=DATE:${data}`,
      'RRULE:FREQ=YEARLY',
      `SUMMARY:${escaparIcs(e.title)}`,
      `URL:${escaparIcs(e.url)}`,
      'END:VEVENT'
    )
  }
  linhas.push('END:VCALENDAR')
  return `${linhas.join('\r\n')}\r\n`
}
