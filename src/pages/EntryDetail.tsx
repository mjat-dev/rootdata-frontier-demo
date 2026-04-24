import { Link, useParams, useNavigate } from 'react-router-dom';
import { useStore, EVIDENCE_LABELS } from '../store';

export default function EntryDetail() {
  const { slug } = useParams();
  const nav = useNavigate();
  const { entries } = useStore();
  const entry = entries.find(e => e.slug === slug);

  if (!entry) {
    return (
      <div className="empty">
        未找到该词条。<Link to="/" style={{ color: 'var(--accent-blue)' }}>返回列表</Link>
      </div>
    );
  }

  const trustClass = entry.trust_level === 'High' ? 'badge-green' : entry.trust_level === 'Medium' ? 'badge-blue' : 'badge-gray';

  return (
    <>
      <div style={{ marginBottom: 12 }}>
        <Link to="/" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>← 返回词条列表</Link>
      </div>

      {entry.has_conflict && (
        <div className="banner banner-warning">
          <strong>⚠ 此条目存在争议信息</strong>
          <span>— 来源区并列展示对立 claim，审核人已标注当前默认展示版本的依据。</span>
        </div>
      )}
      {entry.is_locked && (
        <div className="banner banner-locked">
          <strong>🔒 此词条当前处于受限编辑状态</strong>
          <span>— 普通用户不可继续直接提交修订，如需更新请联系管理员。</span>
        </div>
      )}

      <div className="detail-layout">
        <div className="detail-main">
          <div className="detail-hero">
            <div className="detail-hero-top">
              <div>
                <div className="entry-card-type">{entry.type}</div>
                <h1>{entry.title}</h1>
                <div className="detail-hero-meta">
                  <span className={`badge ${trustClass}`}>● Trust · {entry.trust_level} ({entry.confidence.toFixed(1)})</span>
                  <span className={`badge ${entry.lineage_status === 'Anchored' ? 'badge-green' : 'badge-orange'}`}>
                    ⛓ {entry.lineage_status}
                  </span>
                  <span className="badge badge-gray">v{entry.versions[0]?.version || 1}</span>
                  {entry.tags.map(t => (
                    <span key={t} className="badge badge-blue">#{t}</span>
                  ))}
                </div>
                <p className="detail-hero-summary">{entry.summary}</p>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {!entry.is_locked && (
                  <button className="btn btn-primary" onClick={() => nav(`/entries/${entry.slug}/submit`)}>
                    ✎ Submit Update
                  </button>
                )}
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              最近更新：{entry.updated_at} · entry_id: <span className="mono">{entry.entry_id}</span>
            </div>
          </div>

          <div className="card">
            <div className="card-section">
              <h3 className="card-title">结构化资料</h3>
              {entry.facts.map((f, i) => (
                <div key={i} className="fact-row">
                  <div className="fact-label">{f.label}</div>
                  <div className="fact-value">{f.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-section">
              <h3 className="card-title">来源与验证 · 共 {entry.sources.length} 条</h3>
              {entry.sources.map((s, i) => (
                <div key={i} className="source-item">
                  <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                    {s.label || '来源'}
                  </div>
                  <a className="source-url" href={s.url} target="_blank" rel="noreferrer">
                    {s.url}
                  </a>
                  <div className="source-meta">
                    <span className="badge badge-blue">{EVIDENCE_LABELS[s.evidence_type]}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      by <span className="mono">{s.added_by}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="detail-side">
          <div className="card">
            <div className="card-section">
              <h3 className="card-title">血缘与版本</h3>
              <div className="fact-row">
                <div className="fact-label">当前版本</div>
                <div className="fact-value">v{entry.versions[0]?.version || 1}</div>
              </div>
              <div className="fact-row">
                <div className="fact-label">Lineage 状态</div>
                <div className="fact-value">
                  <span className={`badge ${entry.lineage_status === 'Anchored' ? 'badge-green' : 'badge-orange'}`}>
                    ⛓ {entry.lineage_status}
                  </span>
                </div>
              </div>
              <div className="fact-row">
                <div className="fact-label">Lineage ID</div>
                <div className="fact-value mono" style={{ fontSize: 11 }}>{entry.lineage_id}</div>
              </div>
              <div style={{ marginTop: 12 }}>
                <button className="btn btn-secondary btn-sm" style={{ width: '100%' }}>
                  查看链上证明 →
                </button>
              </div>
            </div>
            <div className="card-section">
              <h3 className="card-title">历史版本</h3>
              {entry.versions.map(v => (
                <div key={v.version} className="version-row">
                  <div>
                    <div style={{ fontWeight: 500 }}>v{v.version}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                      {v.published_at} · {v.author}
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: 11, marginTop: 2 }}>
                      {v.changes}
                    </div>
                  </div>
                  <span className={`badge ${v.lineage_status === 'Anchored' ? 'badge-green' : 'badge-orange'}`}>
                    {v.lineage_status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-section">
              <h3 className="card-title">贡献者</h3>
              {entry.contributors.map((c, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: i < entry.contributors.length - 1 ? '1px solid var(--border-default)' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="mono" style={{ fontSize: 12 }}>{c.name}</span>
                    {c.did && <span className="did-badge">DID</span>}
                  </div>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.fields} 字段</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
