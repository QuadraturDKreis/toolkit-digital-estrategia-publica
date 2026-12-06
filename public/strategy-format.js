import { STAGES } from './model.js';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const isId = value => typeof value === 'string' && uuid.test(value);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const stages = new Map(STAGES.map(stage => [String(stage.id), stage]));
const fieldMaps = new WeakMap();

function writableFields(fields) {
  if (!fieldMaps.has(fields)) {
    fieldMaps.set(fields, new Map(fields.filter(f => f.type !== 'derived').map(f => [f.key, f])));
  }
  return fieldMaps.get(fields);
}

// Check the storage format only. Incomplete plans and references to removed items are valid drafts.
export function validStrategyData(data) {
  if (!object(data) || data.version !== 1 || !object(data.stages) ||
      Object.keys(data).some(key => key !== 'version' && key !== 'stages')) return false;
  const ids = new Set();
  function validRecord(record, fields) {
    if (!object(record) || !isId(record.id) || ids.has(record.id)) return false;
    ids.add(record.id);
    const allowed = writableFields(fields);
    return Object.entries(record).every(([key, value]) => {
      if (key === 'id') return true;
      const field = allowed.get(key);
      if (!field) return false;
      switch (field.type) {
        case 'group': return Array.isArray(value) && value.every(row => validRecord(row, field.fields));
        case 'refs': return Array.isArray(value) && value.every(isId) && new Set(value).size === value.length;
        case 'ref': return value === '' || isId(value);
        case 'select': return value === '' || field.options.includes(value);
        default: return typeof value === 'string';
      }
    });
  }
  return Object.keys(data.stages).length === stages.size && Object.entries(data.stages).every(([key, rows]) => {
    const stage = stages.get(key);
    return stage && Array.isArray(rows) && (stage.multiple || rows.length <= 1) &&
      rows.every(row => validRecord(row, stage.fields));
  });
}
