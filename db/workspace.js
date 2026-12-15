import { exercise } from '../public/lessons.js';
import { validStrategyData } from '../public/strategy-format.js';

export const policy = { version: 'IA-3.0', enabled: false };
function check(value, message = 'Operação indisponível.', status = 403) {
  if (!value) throw Object.assign(new Error(message), { status });
}
const clean = (s, n = 120) => {
  check(
    typeof s === 'string' && s.trim() && s.length <= n,
    'Confira o texto informado.',
    400,
  );
  return s.trim();
};
const clone = (value) => structuredClone(value);
export function newRoom(me, title, data) {
  check(validStrategyData(data), 'Estratégia inválida.', 400);
  return {
    title: clean(title, 240),
    members: { [me]: { name: 'Facilitador', role: 'owner' } },
    phase: 'individual',
    ideas: [],
    votes: {},
    data,
    applied: [],
    cycle: 1,
  };
}
export function roomView(room, me) {
  const self = room.members[me];
  if (!self || self.role === 'pending') return { pending: true };
  const owner = self.role === 'owner',
    revealed = room.phase !== 'individual';
  const members = Object.entries(room.members)
    .filter(([, m]) => owner || m.role !== 'pending')
    .map(([id, m]) => ({ ...m, id }));
  const ideas = room.ideas
    .filter((i) => revealed || i.by === me)
    .map((i) => ({
      ...i,
      count: Object.values(room.votes).filter((v) => v === i.id).length,
    }));
  return {
    title: room.title,
    role: self.role,
    me,
    members,
    ideas,
    phase: room.phase,
    vote: room.votes[me],
    data: room.data,
    cycle: room.cycle,
    applied: room.applied,
  };
}
export function act(room, me, b) {
  const role = room.members[me]?.role,
    owner = role === 'owner';
  if (b.action === 'join' && role) return;
  if (b.action === 'join' && !role) {
    check(Object.keys(room.members).length < 60, 'Sala cheia.', 409);
    room.members[me] = { name: clean(b.name, 40), role: 'pending' };
    return;
  }
  check(role && role !== 'pending');
  if (b.action === 'member') {
    check(
      owner &&
        b.member !== me &&
        Object.hasOwn(room.members, b.member) &&
        ['editor', 'reader', 'remove'].includes(b.role),
    );
    if (b.role === 'remove') {
      delete room.members[b.member];
      delete room.votes[b.member];
    } else room.members[b.member].role = b.role;
  } else if (b.action === 'leave') {
    check(!owner);
    delete room.members[me];
    delete room.votes[me];
  } else if (b.action === 'phase') {
    check(owner);
    if (room.phase === 'closed') {
      room.cycle++;
      room.ideas = [];
      room.votes = {};
      room.phase = 'individual';
    } else room.phase = room.phase === 'individual' ? 'vote' : 'closed';
  } else if (b.action === 'offer') {
    check(role !== 'reader' && room.phase === 'individual');
    const stage = Number(b.stage);
    check(Number.isInteger(stage) && stage >= 1 && stage <= 9);
    const draft = clone(room.data);
    draft.stages[stage] = b.rows;
    check(
      Array.isArray(b.rows) && validStrategyData(draft),
      'Ficha inválida.',
      400,
    );
    room.ideas.push({
      id: crypto.randomUUID(),
      by: me,
      author: room.members[me].name,
      stage,
      rows: b.rows,
      text: clean(b.text, 2000),
      at: new Date().toISOString(),
    });
  } else if (b.action === 'vote') {
    check(
      role !== 'reader' &&
        room.phase === 'vote' &&
        room.ideas.some((i) => i.id === b.idea),
    );
    room.votes[me] = b.idea;
  } else if (b.action === 'apply') {
    check(owner && room.phase === 'closed');
    const idea = room.ideas.find((i) => i.id === b.idea);
    check(idea);
    const next = clone(room.data);
    next.stages[idea.stage] = idea.rows;
    check(
      validStrategyData(next),
      'Os identificadores conflitam. Revise a proposta.',
      409,
    );
    room.data = next;
    room.applied.push({
      cycle: room.cycle,
      author: idea.author,
      at: new Date().toISOString(),
      stage: idea.stage,
      text: idea.text,
    });
  } else check(false);
}
export async function operate(db, me, b) {
  const write = async (sql, ...args) => {
    const result = await db
      .prepare(sql)
      .bind(...args)
      .first();
    check(
      result,
      'A versão mudou. Atualize e confira as propostas antes de reenviar.',
      409,
    );
    return result;
  };
  const personal = 'study-' + me;
  if (b.action === 'list') {
    const list = await db
      .prepare(
        "SELECT id, json_extract(content,'$.title') title FROM workspaces WHERE kind='room' AND (owner=? OR json_extract(content,?) IS NOT NULL)",
      )
      .bind(me, '$.members."' + me + '"')
      .all();
    return { rooms: list.results, policy };
  }
  if (b.action === 'issue') {
    check(policy.enabled, 'A emissão aguarda validação pedagógica.');
    const study = await db
      .prepare('SELECT content FROM workspaces WHERE id=? AND owner=?')
      .bind(personal, me)
      .first();
    const record = JSON.parse(study?.content || '{}');
    check(
      Array.from({ length: 9 }, (_, n) => {
        const proof = record.results?.[n]?.evidence;
        if (
          !Number.isSafeInteger(proof?.tries) ||
          proof.tries < 1 ||
          !Number.isInteger(proof.seed) ||
          proof.seed < 0 ||
          proof.seed > 3
        )
          return false;
        const task = exercise(n, proof);
        return proof.decision === task.answer && proof.reason === task.reason;
      }).every(Boolean),
      'Conclua as nove aplicações.',
    );
    const item = {
      id: crypto.randomUUID(),
      name: clean(b.name, 100),
      date: new Date().toISOString(),
      version: policy.version,
      seconds: Math.floor(Number(record.seconds) || 0),
    };
    await db
      .prepare(
        "INSERT OR IGNORE INTO workspaces VALUES (?,?,'certificate',?,1)",
      )
      .bind('cert-' + me, me, JSON.stringify(item))
      .run();
  }
  if (['issue', 'copy', 'revoke'].includes(b.action)) {
    const row = await db
      .prepare('SELECT content FROM workspaces WHERE id=? AND owner=?')
      .bind('cert-' + me, me)
      .first();
    if (b.action === 'revoke') {
      await db
        .prepare('DELETE FROM workspaces WHERE id=? AND owner=?')
        .bind('cert-' + me, me)
        .run();
      return {};
    }
    return { certificate: row ? JSON.parse(row.content) : null, policy };
  }
  if (b.action === 'create') {
    const id = crypto.randomUUID(),
      room = newRoom(me, b.title, b.data);
    await write(
      "INSERT INTO workspaces SELECT ?,?,'room',?,1 WHERE (SELECT COUNT(*) FROM workspaces WHERE owner=? AND kind='room')<20 RETURNING id",
      id,
      me,
      JSON.stringify(room),
      me,
    );
    return { id, revision: 1, room: roomView(room, me) };
  }
  const study = ['read', 'save', 'erase'].includes(b.action);
  const id = study ? personal : clean(b.id, 40);
  if (!study) check(/^[a-f0-9-]{36}$/.test(id));
  const row = await db
    .prepare('SELECT * FROM workspaces WHERE id=?')
    .bind(id)
    .first();
  if (study) {
    if (b.action === 'read')
      return {
        revision: row?.revision || 0,
        study: row ? JSON.parse(row.content) : null,
        policy,
      };
    if (b.action === 'erase') {
      if (row)
        await write(
          'DELETE FROM workspaces WHERE id=? AND revision=? RETURNING id',
          id,
          b.rev,
        );
      return { revision: 0 };
    }
    check(
      b.study?.version === 1 &&
        Array.isArray(b.study.notes) &&
        Array.isArray(b.study.rounds) &&
        Array.isArray(b.study.history) &&
        b.study.history.every((h) => validStrategyData(h.data)),
      'Caderno inválido.',
      400,
    );
    check(
      (row?.revision || 0) === b.rev,
      'Há outra versão salva. Reabra a conta ou exporte suas notas.',
      409,
    );
    if (!row)
      await write(
        "INSERT OR IGNORE INTO workspaces VALUES (?,?,'study',?,1) RETURNING id",
        id,
        me,
        JSON.stringify(b.study),
      );
    else
      await write(
        'UPDATE workspaces SET content=?,revision=revision+1 WHERE id=? AND revision=? RETURNING id',
        JSON.stringify(b.study),
        id,
        b.rev,
      );
    return { revision: b.rev + 1 };
  }
  check(row?.kind === 'room', 'Sala indisponível.', 404);
  const room = JSON.parse(row.content);
  if (b.action === 'delete') {
    check(row.owner === me);
    await write(
      'DELETE FROM workspaces WHERE id=? AND revision=? RETURNING id',
      id,
      b.rev,
    );
    return {};
  }
  if (b.action !== 'open') {
    if (b.action !== 'join')
      check(
        b.rev === row.revision,
        'A sala mudou. Atualize antes de enviar. Sua proposta continua na aba.',
        409,
      );
    act(room, me, b);
    const content = JSON.stringify(room);
    check(
      new TextEncoder().encode(content).length < 1500000,
      'Sala cheia. Consolide a rodada ou abra outra sala.',
      413,
    );
    await write(
      'UPDATE workspaces SET content=?,revision=revision+1 WHERE id=? AND revision=? RETURNING id',
      content,
      id,
      row.revision,
    );
    row.revision++;
  }
  return { id, revision: row.revision, room: roomView(room, me) };
}
