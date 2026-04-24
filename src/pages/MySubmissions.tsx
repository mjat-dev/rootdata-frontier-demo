import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore, Submission, EVIDENCE_LABELS } from '../store';

function statusBadge(s: Submission) {
  if (s.status === 'Published') return <span className="badge badge-green">● Published</span>;
  if (s.status === 'Rejected') return <span className="badge badge-red">✕ Rejected</span>;
  if (s.status === 'In Review') return <span className="badge badge-orange">⏳ In Review</span>;
  if (s.status === 'Disputed') return <span className="badge badge-orange">⚠ Disputed</span>;
  return <span className="badge badge-gray">{s.status}</span>;
}

function verdictBadge(v: Submission['machine_verdict']) {
  if (v === 'Accepted') return <span className="badge badge-green">机器 · Accepted</span>;
  if (v === 'Rejected') return <span className="badge badge-red">机器 · Rejected</span>;
  return <span className="badge badge-orange">机器 · Needs Review</span>;
}

export default function MySubmissions() {
  const { submissions, currentUser } = useStore();
  const mine = submissions.filter(s => s.submitted_by === currentUser.name);
  const [expandedId, setExpandedId] = useState<string | null>(mine[0]?.submission_id || null);

  const stats = {
    total: mine.length,
    published: mine.filter(s => s.status === 'Published').length,
    in_review: mine.filter(s => s.status === 'In Review').length,
    rejected: mine.filter(s => s.status === 'Rejected').length,
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>我的提交</h1>
          <div className="page-header-sub">
            查看你提交过的所有修订 · 当前状态 · 机器校验结果 · 链上血缘
          </div>
        </div>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-num">{stats.total}</div>
          <div className="stat-label">总提交</div>
        </div>
        <div className="stat-card">
          <div className="stat-num" style={{ color: 'var(--accent-green)' }}>{stats.published}</div>
          <div className="stat-label">已发布</div>
        </div>
        <div className="stat-card">
          <div className="stat-num" style={{ color: 'var(--accent-orange)' }}>{stats.in_review}</div>
          <div className="stat-label">审核中</div>
        </div>
        <div className="stat-card">
          <div className="stat-num" style={{ color: 'var(--accent-red)' }}>{stats.rejected}</div>
          <div className="stat-label">已驳回</div>
        </div>
      </div>

      {mine.length === 0 ? (
        <div className="empty">
          你还没有提交过修订。<Link to="/" style={{ color: 'var(--accent-blue)' }}>去看看词条</Link>
        </div>
      ) : (
        <div className="submission-list">
          {mine.map(s => {
            const expanded = expandedId === s.submission_id;
            return (
              <div key={s.submission_id} className="submission-card">
                <div
                  className="submission-header"
                  onClick={() => setExpandedId(expanded ? null : s.submission_id)}
                >
                  <div style={{ flex: 1 }}>
                    <div className="submission-title-row">
                      <Link to={`/entries/${s.entry_slug}`} className="submission-title" onClick={e => e.stopPropagation()}>
                        {s.entry_title}
                      </Link>
                      <span className="entry-type-tag">{s.entry_type}</span>
                    </div>
                    <div className="submission-meta">
                      <span className="mono">{s.submission_id}</span>
                      <span>· {s.submitted_at}</span>
                      <span>· {s.changes.length} 项变更</span>
                    </div>
                  </div>
                  <div className="submission-badges">
                    {verdictBadge(s.machine_verdict)}
                    {statusBadge(s)}
                    {s.lineage_status && (
                      <span className={`badge ${s.lineage_status === 'Anchored' ? 'badge-green' : 'badge-orange'}`}>
                        ⛓ {s.lineage_status}
                      </span>
                    )}
                    <span className="chevron">{expanded ? '▼' : '▶'}</span>
                  </div>
                </div>

                {expanded && (
                  <div className="submission-body">
                    <div className="submission-section">
                      <div className="submission-section-title">变更内容</div>
                      {s.changes.map((c, i) => (
                        <div key={i} className="diff-row">
                          <div className="diff-field">{c.field}{c.is_new_row ? ' · NEW' : ''}</div>
                          {!c.is_new_row && c.old && (
                            <div className="diff-old">
                              <span className="diff-label">旧</span>
                              <span>{c.old}</span>
                            </div>
                          )}
                          <div className="diff-new">
                            <span className="diff-label">新</span>
                            <span>{c.new}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="submission-section">
                      <div className="submission-section-title">机器校验明细</div>
                      <div className="check-list compact">
                        {s.machine_checks.map(c => (
                          <div key={c.key} className={`check-row check-${c.result}`}>
                            <div className="check-icon">
                              {c.result === 'pass' ? '✓' : c.result === 'fail' ? '✕' : '!'}
                            </div>
                            <div className="check-body">
                              <div className="check-label">{c.label}</div>
                              <div className="check-detail">{c.detail}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {s.reject_reason && (
                      <div className="submission-section">
                        <div className="submission-section-title">驳回原因</div>
                        <div className="reject-reason">{s.reject_reason}</div>
                      </div>
                    )}

                    <div className="submission-section">
                      <div className="submission-section-title">来源（{s.sources.length} 条）</div>
                      {s.sources.map((src, i) => (
                        <div key={i} className="source-item">
                          <div style={{ fontSize: 12, fontWeight: 500 }}>{src.label || '来源'}</div>
                          <a href={src.url} target="_blank" rel="noreferrer" className="source-url">{src.url}</a>
                          <span className="badge badge-blue" style={{ marginTop: 4 }}>{EVIDENCE_LABELS[src.evidence_type]}</span>
                        </div>
                      ))}
                    </div>

                    {s.note && (
                      <div className="submission-section">
                        <div className="submission-section-title">备注</div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{s.note}</div>
                      </div>
                    )}

                    {s.lineage_id && (
                      <div className="submission-section">
                        <div className="submission-section-title">链上血缘</div>
                        <div style={{ fontSize: 13 }}>
                          Lineage ID: <span className="mono">{s.lineage_id}</span> ·{' '}
                          <span className={`badge ${s.lineage_status === 'Anchored' ? 'badge-green' : 'badge-orange'}`}>
                            ⛓ {s.lineage_status}
                          </span>
                        </div>
                      </div>
                    )}

                    {s.status === 'Rejected' && (
                      <div className="submission-actions">
                        <Link to={`/entries/${s.entry_slug}/submit`} className="btn btn-primary btn-sm">
                          修正并重新提交
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
