/** "Férias no Sul" → "ferias-no-sul.ics". */
function calendarFileName(name: string) {
  const slug = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${slug || 'viagem'}.ics`;
}

/** Salva o texto como arquivo, pelo download do navegador. */
function saveFile(content: string, fileName: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/calendar' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: fileName });
  link.click();
  URL.revokeObjectURL(url);
}

export { calendarFileName, saveFile };
