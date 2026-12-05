import { STAGES, recordLabel, progressFor, issuesFor, displayValue, isApplicable } from './model.js';

const clean = value => String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
const missingLabel = field => field.optional ? '[Opcional · não informado]' : '[Não preenchido]';
const statuses = { completed: 'Concluída', partial: 'Em preenchimento', empty: 'Não iniciada' };

function indexRecords(data) {
  const locations = new Map();
  for (const stage of STAGES) {
    (data.stages[stage.id] || []).forEach((record, index) => {
      const number = stage.id + '.' + (index + 1);
      locations.set(record.id, 'Canvas ' + number);
      for (const field of stage.fields.filter(f => f.type === 'group')) {
        (record[field.key] || []).forEach((row, rowIndex) => {
          locations.set(row.id, 'Canvas ' + number + ' · ' + field.label + ' ' + (rowIndex + 1));
        });
      }
    });
  }
  return locations;
}

export function buildReport({title, data}) {
  const report = [];
  const add = (type, text) => report.push({type, text: clean(text)});
  const progress = progressFor(data);
  const issues = issuesFor(data);
  const locations = indexRecords(data);
  add('title', title || 'Estratégia de Inteligência Artificial');
  add('subtitle', 'Rascunho da estratégia de inteligência artificial');
  add('p', 'Toolkit Digital Estratég.IA Pública · ' + progress.percent + '% do processo concluído. ' + progress.completed + ' de ' + progress.total + ' etapas concluídas.');
  add('p', issues.length ? 'Pendências sinalizadas: ' + issues.length + '. Cada etapa identifica as lacunas e as providências correspondentes.' : 'O preenchimento passou pelas verificações automáticas do toolkit. A aprovação da estratégia cabe à organização.');

  for (const stage of STAGES) {
    const records = data.stages[stage.id] || [];
    const stageProgress = progress.stages.find(item => item.id === stage.id);
    add('h1', 'Canvas ' + stage.id + ' · ' + stage.title);
    add('subtitle', (statuses[stageProgress?.status] || 'Não iniciada') + ' · ' + (stageProgress?.percent || 0) + '%');
    if (!records.length) add('p', '[Canvas não preenchido]');

    function renderField(record, field, row) {
      if (!isApplicable(data, stage.id, record, field, row)) return;
      const value = clean(displayValue(data, stage.id, record, field, row));
      let origin = '';
      if (field.type === 'ref' || field.type === 'refs') {
        const ids = (row || record)[field.key];
        const list = (Array.isArray(ids) ? ids : [ids]).map(id => locations.get(id)).filter(Boolean);
        if (list.length) origin = '  [Origem: ' + list.join(' / ') + ']';
      }
      add('p', field.label + ': ' + (value || missingLabel(field)) + origin);
    }

    records.forEach((record, index) => {
      const label = clean(recordLabel(data, stage.id, record));
      if (stage.multiple || records.length > 1) {
        add('h2', 'Canvas ' + stage.id + '.' + (index + 1) + (label ? ' · ' + label : ''));
      }
      let previousSection = '';
      for (const field of stage.fields) {
        if (!isApplicable(data, stage.id, record, field)) continue;
        if (field.section && previousSection !== field.section) {
          add('h3', field.section);
          previousSection = field.section;
        }
        if (field.type !== 'group') {
          renderField(record, field);
          continue;
        }
        const rows = record[field.key] || [];
        if (!rows.length) add('p', field.label + ': ' + missingLabel(field));
        rows.forEach((row, rowIndex) => {
          add('h3', field.label + ' · ' + (rowIndex + 1));
          for (const subfield of field.fields) renderField(record, subfield, row);
        });
      }
    });
    const pending = issues.filter(issue => issue.stageId === stage.id);
    if (pending.length) {
      add('h2', 'Pendências do Canvas ' + stage.id);
      for (const issue of pending) {
        const found = locations.get(issue.rowId) || locations.get(issue.recordId) || 'Canvas ' + stage.id;
        add('p', 'Gravidade ' + issue.severity + ' · ' + found + ' · ' + issue.title + '\n' + issue.action);
      }
    }
  }
  add('h1', 'Referência metodológica');
  add('p', 'Estratég.IA Pública. Toolkits e ferramentas criadas por Rodrigo Narcizo para a rede Conexão Inovação Pública. Contato: rede@conexaoinovacaopublica.org');
  add('p', 'As ferramentas foram utilizadas no evento Estratég.IA Thon! promovido pela rede Conexão Inovação Pública em novembro de 2025.');
  return report;
}

function safeFilename(title) {
  return (clean(title).replace(/[<>:"/\\|?*]/g, '-').replace(/[. ]+$/g, '').slice(0, 95).trim() || 'Estrategia-de-IA') + '-rascunho';
}

async function makeWord(report, title) {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, Header, Footer, PageNumber, AlignmentType } = await import('./vendor/docx.mjs');
  const levels = {title: HeadingLevel.TITLE, subtitle: HeadingLevel.SUBTITLE, h1: HeadingLevel.HEADING_1, h2: HeadingLevel.HEADING_2, h3: HeadingLevel.HEADING_3};
  const paragraphs = report.map(({type, text}) => {
    const pieces = clean(text).split(/\r\n?|\n/);
    return new Paragraph({
      heading: levels[type],
      keepNext: type === 'title' || type.startsWith('h'),
      children: pieces.map((piece, index) => new TextRun({text: piece, ...(index ? {break: 1} : {})}))
    });
  });
  const heading = (size, color, before, after) => ({
    run: {font: 'Arial', size, color, bold: true},
    paragraph: {spacing: {before, after}, keepNext: true}
  });
  const document = new Document({
    creator: 'Toolkit Digital Estratég.IA Pública', title: clean(title), description: 'Rascunho da estratégia de inteligência artificial',
    styles: {default: {
      document: {run: {font: 'Arial', size: 22, color: '2D2838', language: {value: 'pt-BR'}}, paragraph: {spacing: {line: 288, after: 100}, widowControl: true}},
      title: heading(48, '38116E', 90, 120),
      subtitle: {run: {color: '64576D', size: 23}, paragraph: {spacing: {after: 175}}},
      heading1: heading(34, '52228F', 320, 145),
      heading2: heading(27, '422C60', 245, 110),
      heading3: heading(23, '422C60', 165, 70)
    }},
    sections: [{
      properties: {page: {size: {width: 11906, height: 16838}, margin: {top: 1150, bottom: 1100, left: 1050, right: 1050, header: 500, footer: 480}}},
      headers: {default: new Header({children: [new Paragraph({children: [new TextRun({text: 'ESTRATÉG.IA PÚBLICA', color: '6233A0', bold: true, size: 17})]})]})},
      footers: {default: new Footer({children: [new Paragraph({alignment: AlignmentType.RIGHT, children: [
        new TextRun({text:'Rascunho da estratégia de IA  ·  ', color:'64576D', size:18}),
        new TextRun({children:[PageNumber.CURRENT], color:'64576D', size:18})
      ]})]})},
      children: paragraphs
    }]
  });
  return Packer.toBlob(document);
}

const pdfStyles = {
  title: {size: 25, line: 31, before: 3, after: 10, bold: true, color: 'brand'},
  subtitle: {size: 12, line: 16, before: 0, after: 10, color: 'muted'},
  h1: {size: 18, line: 23, before: 16, after: 7, bold: true, color: 'brand'},
  h2: {size: 14, line: 19, before: 12, after: 5, bold: true, color: 'ink'},
  h3: {size: 11.5, line: 16, before: 7, after: 3, bold: true, color: 'ink'},
  p: {size: 10.5, line: 15, before: 0, after: 6, color: 'ink'}
};

// Keep explicit line breaks and split exceptionally long URLs/IDs at a character boundary.
function wrapLines(text, width, measure) {
  const result = [];
  for (const paragraph of text.replace(/\r\n?/g, '\n').split('\n')) {
    let current = '';
    for (const word of paragraph.trim().split(/\s+/)) {
      if (!word) continue;
      const combined = current ? current + ' ' + word : word;
      if (measure(combined) <= width) {
        current = combined;
        continue;
      }
      if (current) result.push(current);
      current = '';
      if (measure(word) <= width) {
        current = word;
        continue;
      }
      let advance = 0;
      for (const char of word) {
        const partWidth = measure(char);
        if (current && advance + partWidth > width) {
          result.push(current);
          current = '';
          advance = 0;
        }
        current += char;
        advance += partWidth;
      }
    }
    result.push(current);
  }
  return result;
}

async function makePdf(report, title) {
  const {PDFDocument, StandardFonts, rgb, PageSizes, PDFHexString, PDFOperator, PDFName, endMarkedContent} = await import('./vendor/pdf.mjs');
  const doc = await PDFDocument.create();
  doc.setTitle(clean(title));
  doc.setAuthor('Toolkit Digital Estratég.IA Pública');
  doc.setSubject('Rascunho da estratégia de inteligência artificial');
  doc.setLanguage('pt-BR');
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const encodable = new Set(regular.getCharacterSet());
  const colors = {ink: rgb(.17,.14,.21), brand: rgb(.31,.12,.53), muted: rgb(.37,.32,.42)};
  const [width, height] = PageSizes.A4;
  const left = 53, top = height - 75, bottom = 55, lineWidth = width - 2 * left;
  let page, y;
  function nextPage() {
    page = doc.addPage(PageSizes.A4);
    page.drawText('ESTRATÉG.IA PÚBLICA', {x: left, y: height - 38, size: 9, font: bold, color: colors.brand});
    page.drawLine({start: {x: left, y: height - 48}, end: {x: width - left, y: height - 48}, thickness: .6, color: rgb(.84,.78,.91)});
    y = top;
  }
  // Portuguese uses selectable PDF text. For characters beyond WinAnsi, let the browser
  // render the line with its Unicode fonts and carry its exact text in the PDF ActualText.
  let canvas;
  function measureContext(style) {
    canvas ||= document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx.font = (style.bold ? 'bold ' : '') + style.size + 'px Arial, sans-serif';
    return ctx;
  }
  function isNative(text) { return Array.from(text).every(c => encodable.has(c.codePointAt(0))); }
  async function drawLine(text, style, font) {
    if (!text) return;
    const ink = colors[style.color];
    if (isNative(text)) {
      page.drawText(text, {x: left, y, size: style.size, font, color: ink});
      return;
    }
    const ctx = measureContext(style);
    const metrics = ctx.measureText(text);
    const inkWidth = Math.max(metrics.width, metrics.actualBoundingBoxRight || 0) + 2;
    const ascent = Math.max(style.size, metrics.actualBoundingBoxAscent || 0) + 2;
    const descent = Math.max(style.size * .3, metrics.actualBoundingBoxDescent || 0) + 2;
    const picture = document.createElement('canvas');
    picture.width = Math.ceil(inkWidth * 3);
    picture.height = Math.ceil((ascent + descent) * 3);
    const g = picture.getContext('2d');
    g.scale(3,3);
    g.font = ctx.font;
    g.fillStyle = 'rgb(' + [ink.red, ink.green, ink.blue].map(c=>Math.round(c*255)).join(',') + ')';
    g.fillText(text, 0, ascent);
    const png = await doc.embedPng(picture.toDataURL('image/png'));
    const properties = doc.context.obj({ActualText: PDFHexString.fromText(text)});
    page.pushOperators(PDFOperator.of('BDC',[PDFName.of('Span'), properties]));
    // A text-show operator lets assistive readers and PDF extractors honor ActualText.
    page.drawText('x', {x:left, y, size:style.size, font, opacity:0});
    page.pushOperators(endMarkedContent());
    page.drawImage(png, {x:left, y:y - descent, width: picture.width / 3, height: picture.height / 3});
  }
  nextPage();
  for (const block of report) {
    const style = pdfStyles[block.type] || pdfStyles.p;
    const font = style.bold ? bold : regular;
    const text = clean(block.text).normalize('NFC');
    const measure = value => isNative(value) ? font.widthOfTextAtSize(value,style.size) : measureContext(style).measureText(value).width;
    const lines = wrapLines(text,lineWidth,measure);
    const keepNextLine = block.type === 'title' || block.type.startsWith('h');
    const blockReserve = keepNextLine ? Math.min(lines.length,3)*style.line + 16 : style.line;
    if (y < top && y - style.before - blockReserve < bottom) nextPage();
    if (y < top) y -= style.before;
    for (const line of lines) {
      if (y - style.size < bottom) nextPage();
      await drawLine(line, style, font);
      y -= style.line;
    }
    y -= style.after;
  }
  const pages = doc.getPages();
  pages.forEach((p, index) => {
    const label = 'Rascunho da estratégia de IA  ·  ' + (index + 1) + ' / ' + pages.length;
    p.drawText(label, {x:width-left-regular.widthOfTextAtSize(label,9), y:30, size:9, font:regular, color:colors.muted});
  });
  return new Blob([await doc.save()], {type:'application/pdf'});
}

export async function downloadReport(format, report, title) {
  if (!['pdf','docx'].includes(format)) throw new Error('Formato de exportação desconhecido.');
  const file = format === 'pdf' ? await makePdf(report,title) : await makeWord(report,title);
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = safeFilename(title) + '.' + format;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
