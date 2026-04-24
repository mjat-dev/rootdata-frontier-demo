import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useStore, Entry } from '../store';

function trustBadge(level: Entry['trust_level']) {
  if (level === 'High') return <span className="badge badge-green">● Verified · High</span>;
  if (level === 'Medium') return <span className="badge badge-blue">● Medium</span>;
  return <span className="badge badge-gray">● Low</span>;
}

function lineageBadge(status: Entry['lineage_status']) {
  if (status === 'Anchored') return <span className="badge badge-green" title="Codatta Lineage 已锚定">⛓ Anchored</span>;
  return <span className="badge badge-orange" title="Lineage 待锚定">⛓ Pending</span>;
}

function statusBadge(e: Entry) {
  if (e.is_locked) return <span className="badge badge-gray">🔒 Locked</span>;
  if (e.has_conflict) return <span className="badge badge-orange">⚠ Disputed</span>;
  return <span className="badge badge-gray">{e.status}</span>;
}

export default function FrontierList() {
  const { entries } = useStore();
  const [q, setQ] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const types = useMemo(() => ['all', ...Array.from(new Set(entries.map(e => e.type)))], [entries]);

  const filtered = entries.filter(e => {
    if (typeFilter !== 'all' && e.type !== typeFilter) return false;
    if (!q.trim()) return true;
    const needle = q.toLowerCase();
    return (
      e.title.toLowerCase().includes(needle) ||
      e.summary.toLowerCase().includes(needle) ||
      e.tags.some(t => t.toLowerCase().includes(needle))
    );
  });

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Human Dashboard · 词条</h1>
          <div className="page-header-sub">
            经过验证的加密项目资料库 · 共 {entries.length} 条词条
          </div>
        </div>
      </div>

      <div className="list-toolbar">
        <input
          className="search-input"
          placeholder="搜索词条（标题 / 摘要 / 别名 / 标签）"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        <select className="select" style={{ width: 180 }} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
          {types.map(t => (
            <option key={t} value={t}>
              {t === 'all' ? '全部类型' : t}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="empty">
          没有匹配的词条。<br />
          <Link to="/" style={{ color: 'var(--accent-blue)' }}>清空筛选</Link> 或提交新词条。
        </div>
      ) : (
        <div className="entry-grid">
          {filtered.map(e => (
            <Link key={e.entry_id} to={`/entries/${e.slug}`} className="entry-card">
              <div className="entry-card-top">
                <div>
                  <div className="entry-card-type">{e.type}</div>
                  <h3 className="entry-card-title">{e.title}</h3>
                </div>
                {statusBadge(e)}
              </div>
              <p className="entry-card-summary">{e.summary}</p>
              <div className="entry-card-footer">
                <div className="entry-card-badges">
                  {trustBadge(e.trust_level)}
                  {lineageBadge(e.lineage_status)}
                </div>
                <span className="entry-card-time">{e.updated_at}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
