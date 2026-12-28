// Datas da "Festa Litúrgica". Sem dependências, para rodar no site e em `node --test`.
export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
  'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

// "12 de outubro", "1º de maio", "10 e 11 de agosto". Data antiga ("anteriormente 15 de março") é lida e descartada
// aqui, e não com lookbehind, que quebra o site inteiro no Safari anterior ao 16.4.
const DATA = new RegExp(`(anteriormente\\s+)?(\\d{1,2})º?(?:\\s+e\\s+(\\d{1,2})º?)?\\s+de\\s+(${MESES.join('|')})`, 'gi')

// "24 de junho (Nascimento) e 29 de agosto (Martírio)" → [{ day: 24, month: 5 }, { day: 29, month: 7 }].
export const parseFestas = (texto) =>
  [...String(texto || '').matchAll(DATA)].flatMap(([, antiga, dia, segundo, mes]) =>
    (antiga ? [] : [dia, segundo]).filter(Boolean).map((d) => ({ day: Number(d), month: MESES.indexOf(mes.toLowerCase()) })))

export const festaEm = (lista, dia, mes) =>
  lista.filter((s) => parseFestas(s.feastDay).some((f) => f.day === dia && f.month === mes))

// Quem abre o "Santo do dia" quando a data tem mais de uma festa: um por ano, em rodízio.
export const destaqueDoDia = (celebrados, ano) => celebrados[ano % celebrados.length]
