import {
  STAGES, createRecord, createRow, displayValue, isApplicable, issuesFor, optionsFor, recordLabel
} from './model.js';

const uid = () => 'ep-' + crypto.randomUUID();
const element = (tag, className, value) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
};
const icon = name => {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'ed-icon');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', '/ui/icons.svg#' + name);
  svg.append(use);
  return svg;
};
function button(label, marker, run, style = '') {
  const b = element('button', 'ed-button ' + style);
  b.type = 'button';
  if (marker) b.append(icon(marker));
  b.append(document.createTextNode(label));
  b.addEventListener('click', run);
  return b;
}

const groupNames = {
  anti:'característica', events:'evento', futures:'característica', indicators:'indicador',
  metrics:'indicador', krs:'resultado-chave', deliverables:'entrega', risks:'evento',
  composition:'integrante', probability:'nível', severity:'nível', ratings:'combinação',
  prevention:'ação', mitigation:'ação'
};
const sourceGroups = {
  anti: [[2,'anti']], futures: [[2,'futures']], indicators: [[2,'indicators']],
  objectives: [[3,'objective']], projectKrs: [[3,'krs']], probability: [[8,'probability']],
  severity: [[8,'severity']], riskEvents: [[2,'events'],[4,'risks']]
};
const copyNouns = {3:'OKR', 4:'projeto', 9:'ficha de risco'};

export function renderEditor({container, data, stageId, recordId, fieldKey, rowId, onChange, onNavigate}) {
  stageId = Number(stageId);
  const stage = STAGES.find(item => item.id === stageId);
  if (!stage) return;
  const records = data.stages[stageId];
  let record = records.find(item => item.id === recordId) || records[0];
  let refsToUpdate = [];
  let problemSlots = [];
  let derivedOutputs = [];
  let picker;
  let addCopyButton;
  let frame;
  let sectionRoot;
  const targets = new Map();
  const root = element('div','ed-canvas');
  container.replaceChildren(root);

  function targetId(key, row) {
    return [key || '',row || ''].join('/');
  }
  function remember(key, row, wrap, control = wrap) {
    targets.set(targetId(key,row), {wrap, control});
  }
  function jump(key, row, highlight = false, choice) {
    const to = targets.get(targetId(key,row)) || targets.get(targetId(key?.split('.')[0]));
    if (!to) {
      if (!record && addCopyButton) addCopyButton.focus();
      return;
    }
    let control = typeof to.control === 'function' ? to.control() : to.control;
    if (choice !== undefined) {
      control = Array.from(to.wrap.querySelectorAll('input[type=checkbox]')).find(el => el.value === choice) || control;
    }
    if (!control) control = to.wrap;
    if (!control.matches('button, input, textarea, select, a, [tabindex]')) control.tabIndex = -1;
    if (highlight) {
      root.querySelector('.ed-highlight')?.classList.remove('ed-highlight');
      to.wrap.classList.add('ed-highlight');
      to.wrap.scrollIntoView({ behavior:'auto', block:'center' });
    }
    control.focus({preventScroll:true});
  }
  function go(id, rec, key, row) {
    onNavigate({stageId:id,recordId:rec,fieldKey:key,rowId:row});
  }
  function addRecord() {
    record = createRecord(stageId);
    records.push(record);
    onChange();
    paint();
    go(stageId,record.id);
  }
  function removeRecord() {
    const label = recordLabel(data,stageId,record);
    if (!window.confirm('Excluir “' + label + '” desta estratégia? Os vínculos existentes poderão precisar de revisão.')) return;
    const at = records.indexOf(record);
    records.splice(at,1);
    record = records[Math.min(at,records.length-1)];
    onChange();
    paint();
    go(stageId,record?.id);
  }
  function showHeader() {
    const header = element('header','ed-header');
    header.append(element('h2','',stage.multiple ? 'Preencher ' + copyNouns[stageId] : 'Preencher canvas'));
    if (stage.multiple) {
      const toolbar = element('div','ed-copies');
      if (records.length) {
        const label = element('label','ed-field-label','Ficha em edição');
        picker = element('select','ed-input ed-picker');
        picker.id = uid();
        label.htmlFor = picker.id;
        for (const item of records) {
          const option = element('option','',recordLabel(data,stageId,item));
          option.value = item.id;
          picker.append(option);
        }
        picker.value = record.id;
        picker.addEventListener('change', () => { record = records.find(r => r.id === picker.value); go(stageId,record.id); });
        const selectWrap = element('div','ed-picker-wrap');
        selectWrap.append(label,picker);
        toolbar.append(selectWrap);
      }
      addCopyButton = button('Adicionar ' + copyNouns[stageId],'Plus',addRecord,'ed-strong');
      toolbar.append(addCopyButton);
      if (record) toolbar.append(button('Excluir ficha','Trash2',removeRecord,'ed-remove'));
      header.append(toolbar);
    }
    root.append(header);
  }
  function refresh() {
    if (!record) return;
    for (const update of derivedOutputs) update();
    for (const update of refsToUpdate) update();
    if (picker) {
      const current = Array.from(picker.options).find(o=>o.value===record.id);
      if (current) current.textContent = recordLabel(data,stageId,record);
    }
    const issues = issuesFor(data).filter(i => i.stageId === stageId && (!i.recordId || i.recordId === record.id));
    const levels = {alta:0,'média':1,baixa:2};
    for (const slot of problemSlots) {
      const matches = issues.filter(i => i.fieldKey === slot.key && (!i.rowId ? !slot.row : i.rowId === slot.row));
      matches.sort((a,b)=>levels[a.severity]-levels[b.severity]);
      if (!matches.length) { slot.notice.hidden = true; slot.notice.textContent = ''; continue; }
      const issue = matches[0];
      slot.notice.hidden = false;
      slot.notice.dataset.level = issue.severity;
      const messages = matches.map(i=>{
        const action = i.action || i.title;
        return slot.help && action.endsWith(slot.help) ? action.slice(0,-slot.help.length).trim() : action;
      });
      const message = 'Pendência ' + issue.severity + ' · ' + [...new Set(messages)].join(' ');
      if (slot.notice.textContent !== message) slot.notice.textContent = message;
    }
  }
  function change() {
    onChange();
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(refresh);
  }
  function sourceLinks(field) {
    const holder = element('div','ed-sources');
    const routes = sourceGroups[field.source] || [];
    if (stageId === 4 && field.source === 'projectKrs') {
      holder.append(button('Vincular objetivos neste projeto',null,()=>jump('okrIds',null,true),'ed-link'));
    }
    for (const [id,key] of routes) {
      const target = id === stageId ? record : data.stages[id]?.[0];
      const label = id===stageId ? 'Editar opções neste canvas' : 'Editar origem no canvas ' + id;
      holder.append(button(label,null,()=>id===stageId ? jump(key,null,true) : go(id,target?.id,key),'ed-link'));
    }
    return holder;
  }
  function fieldShell(f, key, row, parent, grouped = false) {
    const wrap = element(grouped ? 'section' : 'div',grouped ? 'ed-group' : 'ed-field');
    const label = element(grouped ? 'h4' : 'label', grouped ? 'ed-group-label' : 'ed-field-label',f.label);
    const help = element('p','ed-help',f.help);
    const notice = element('p','ed-notice');
    help.id = uid();
    notice.id = uid(); notice.hidden = true;
    wrap.dataset.field = key;
    if (row) wrap.dataset.row = row.id;
    wrap.append(label);
    if (f.help) wrap.append(help);
    parent.append(wrap);
    problemSlots.push({key,row:row?.id,notice,help:f.help});
    return {wrap,label,help,notice,descriptions:[f.help ? help.id : null,notice.id].filter(Boolean).join(' ')};
  }
  function drawField(f, parent, row, groupKey) {
    if (!isApplicable(data, stageId, record, f, row)) return;
    const key = groupKey ? groupKey + '.' + f.key : f.key;
    if (f.type === 'group') { drawGroup(f,parent); return; }
    const {wrap,label,notice,descriptions} = fieldShell(f,key,row,parent);
    const holder = row || record;
    const value = () => holder[f.key];
    const id = uid();
    label.htmlFor = id;
    let control;
    if (f.type === 'derived') {
      control = element('output','ed-derived');
      const update = () => {
        const content = displayValue(data,stageId,record,f,row);
        control.textContent = content || 'Aguardando preenchimento da origem.';
      };
      derivedOutputs.push(update);
      control.setAttribute('aria-live','off');
    } else if (f.type === 'refs') {
      control = element('div','ed-checks');
      control.setAttribute('role','group');
      label.id = uid();
      control.setAttribute('aria-labelledby',label.id);
      label.removeAttribute('for');
      let prior = '';
      const update = () => {
        const options = optionsFor(data,stageId,record,f,row);
        const selected = Array.isArray(value()) ? value() : [];
        const missing = selected.filter(item=>!options.some(o=>o.id===item));
        const available = [...options,...missing.map(item=>({id:item,label:'Vínculo indisponível na origem'}))];
        const signature = JSON.stringify([available,selected]);
        if (prior === signature) return;
        prior = signature;
        control.replaceChildren();
        if (!available.length) control.append(element('p','ed-empty-options','Cadastre as opções na origem para selecioná-las aqui.'));
        for (const item of available) {
          const option = element('label','ed-choice');
          const box = element('input');
          box.type = 'checkbox'; box.value = item.id; box.checked = selected.includes(item.id);
          box.addEventListener('change',()=>{
            const current = Array.isArray(value()) ? value() : [];
            holder[f.key] = box.checked ? [...new Set([...current,item.id])] : current.filter(i=>i!==item.id);
            onChange(); paint(); jump(key,row?.id,false,item.id);
          });
          option.append(box,element('span','',item.label));
          control.append(option);
        }
      };
      refsToUpdate.push(update);
    } else if (f.type === 'select' || f.type === 'ref') {
      control = element('select','ed-input');
      let prior = '';
      const update = () => {
        const options = f.type === 'ref' ? optionsFor(data,stageId,record,f,row) :
          f.options.map(v=>({id:v,label:v}));
        const selected = value() || '';
        const signature = JSON.stringify([options,selected]);
        if (prior === signature) return;
        prior = signature;
        const blank = element('option','','Selecione uma opção'); blank.value='';
        control.replaceChildren(blank);
        for (const o of options) {
          const opt=element('option','',o.label); opt.value=o.id; control.append(opt);
        }
        if (selected && !options.some(o=>o.id===selected)) {
          const opt=element('option','','Vínculo indisponível na origem'); opt.value=selected; control.append(opt);
        }
        control.value=selected;
      };
      refsToUpdate.push(update);
      control.addEventListener('change',()=>{
        holder[f.key] = control.value;
        onChange(); paint(); jump(key,row?.id);
      });
    } else {
      control = element(f.type==='textarea' ? 'textarea':'input','ed-input');
      if (f.type==='textarea') control.rows = 3;
      else control.type = 'text';
      control.value = value() ?? '';
      control.addEventListener('input',()=>{ holder[f.key] = control.value; change(); });
    }
    control.id = id;
    control.setAttribute('aria-describedby',descriptions);
    wrap.append(control);
    if (f.type==='ref'||f.type==='refs') wrap.append(sourceLinks(f));
    wrap.append(notice);
    remember(key,row?.id,wrap,()=>f.type==='refs' ? control.querySelector('input') || wrap.querySelector('button') || wrap : control);
  }
  function drawGroup(f, parent) {
    const {wrap,label,notice} = fieldShell(f,f.key,null,parent,true);
    const rows = record[f.key] || (record[f.key]=[]);
    const itemName = groupNames[f.key] || 'item';
    const add = button('Adicionar ' + itemName,'Plus',()=>{
      const added = createRow(f);
      rows.push(added); onChange(); paint();
      const first = f.fields.find(sub=>isApplicable(data,stageId,record,sub,added));
      jump(first ? f.key+'.'+first.key : f.key, first ? added.id : null,true);
    });
    label.id = uid();
    wrap.setAttribute('aria-labelledby',label.id);
    remember(f.key,null,wrap,add);
    wrap.append(notice);
    for (const [index,row] of rows.entries()) {
      const card = element('fieldset','ed-row');
      const title = itemName.charAt(0).toUpperCase()+itemName.slice(1)+' '+(index+1);
      card.append(element('legend','ed-row-title',title));
      const rowTools = element('div','ed-row-tools');
      const remove = button('Remover','Trash2',()=>{
        if (!window.confirm('Remover “' + title + '” de “' + f.label + '”? Os vínculos existentes poderão precisar de revisão.')) return;
        rows.splice(rows.indexOf(row),1); onChange(); paint(); jump(f.key,null,true);
      },'ed-remove ed-small');
      remove.setAttribute('aria-label','Remover ' + title);
      rowTools.append(remove);
      card.append(rowTools);
      remember(f.key,row.id,card,()=>card.querySelector('input,textarea,select,button'));
      for(const sub of f.fields) drawField(sub,card,row,f.key);
      if ((stageId === 2 && f.key === 'events') || (stageId === 4 && f.key === 'risks')) {
        const openRisk = button('Gerenciar este evento no canvas 9','ShieldCheck',()=>{
          if (!String(row.name || '').trim()) return;
          const riskRecords = data.stages[9];
          let risk = riskRecords.find(item=>item.eventId === row.id);
          if (!risk) {
            risk = riskRecords.find(item=>Object.entries(item).every(([key,val])=>
              key === 'id' || (Array.isArray(val) ? !val.length : !val)
            ));
            if (!risk) { risk = createRecord(9); riskRecords.push(risk); }
            risk.eventId = row.id;
            onChange();
          }
          go(9,risk.id,'eventId');
        });
        const syncRiskLink = () => { openRisk.hidden = !String(row.name || '').trim(); };
        refsToUpdate.push(syncRiskLink);
        card.append(openRisk);
      }
      wrap.append(card);
    }
    wrap.append(add);
  }
  function paint() {
    if (frame) cancelAnimationFrame(frame);
    targets.clear(); problemSlots=[]; derivedOutputs=[]; refsToUpdate=[]; picker=null; addCopyButton=null;
    root.replaceChildren();
    showHeader();
    if (!record) return;
    const layout = element('div','ed-layout');
    const form = element('div','ed-form');
    const sectionNav = element('nav','ed-section-nav');
    sectionNav.setAttribute('aria-label','Seções do canvas');
    sectionNav.append(element('h3','','Neste canvas'));
    layout.append(form);
    root.append(layout);
    sectionRoot = form;
    let sectionName;
    let sections = 0;
    for (const f of stage.fields) {
      if (!isApplicable(data,stageId,record,f)) continue;
      if (f.section !== sectionName) {
        sectionName = f.section;
        sectionRoot = f.section ? element('section','ed-section') : form;
        if (f.section) {
          const heading = element('h3','ed-section-title',f.section);
          sectionRoot.append(heading); form.append(sectionRoot);
          heading.tabIndex = -1;
          sectionNav.append(button(f.section,null,()=>{
            heading.scrollIntoView({behavior:'auto',block:'start'});
            heading.focus({preventScroll:true});
          },'ed-section-link'));
          sections++;
        }
      }
      drawField(f,sectionRoot);
    }
    if (sections >= 2) {
      layout.classList.add('ed-with-nav');
      layout.append(sectionNav);
    }
    refresh();
  }
  paint();
  if (fieldKey) requestAnimationFrame(()=>{if(root.isConnected) jump(fieldKey,rowId,true);});
}
