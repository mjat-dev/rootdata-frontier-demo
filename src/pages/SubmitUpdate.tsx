import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useStore, EvidenceType, EVIDENCE_LABELS, Source, MachineCheck, MachineVerdict } from '../store';

type Phase = 'editing' | 'validating' | 'result';

export default function SubmitUpdate() {
  const { slug } = useParams();
  const nav = useNavigate();
  const { entries, runMachineValidation, submitWithValidation } = useStore();
  const entry = entries.find(e => e.slug === slug);

  const [fieldLabel, setFieldLabel] = useState('最新融资');
  const [newValue, setNewValue] = useState('Series B · $165M · Polychain 领投（2022-10）');
  const [isNewRow, setIsNewRow] = useState(false);

  const [sources, setSources] = useState<Source[]>([
    {
      url: 'https://uniswap.org/blog/uniswap-labs-series-b',
      evidence_type: 'primary_document',
      added_by: 'charlie.eth',
      label: 'Uniswap Labs 官方公告',
    },
  ]);
  const [note, setNote] = useState('补充 Series B 融资信息。');

  const [phase, setPhase] = useState<Phase>('editing');
  const [runningChecks, setRunningChecks] = useState<MachineCheck[]>([]);
  const [finalChecks, setFinalChecks] = useState<MachineCheck[]>([]);
  const [verdict, setVerdict] = useState<MachineVerdict | null>(null);
  const [submissionId, setSubmissionId] = useState<string>('');

  if (!entry) return <div className="empty">词条不存在</div>;

  const existingFact = entry.facts.find(f => f.label === fieldLabel);
  const oldValue = existingFact?.value;

  const addSource = () => {
    setSources([
      ...sources,
      { url: '', evidence_type: 'third_party_attested', added_by: 'charlie.eth' },
    ]);
  };
  const removeSource = (i: number) => setSources(sources.filter((_, idx) => idx !== i));
  const updateSource = (i: number, patch: Partial<Source>) => {
    setSources(sources.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  };

  const canSubmit =
    fieldLabel.trim() &&
    newValue.trim() &&
    sources.length > 0 &&
    sources.every(s => s.url.trim());

  const handleSubmit = async () => {
    const input = {
      entry_id: entry.entry_id,
      changes: [
        {
          field: fieldLabel,
          old: isNewRow ? undefined : oldValue,
          new: newValue,
          is_new_row: isNewRow,
        },
      ],
      sources,
      note,
    };

    const checks = runMachineValidation(input, entry);
    setPhase('validating');
    setRunningChecks([]);

    // 逐条展示 check，每个 450ms
    for (let i = 0; i < checks.length; i++) {
      await new Promise(r => setTimeout(r, 450));
      setRunningChecks(prev => [...prev, checks[i]]);
    }
    await new Promise(r => setTimeout(r, 400));

    const { submission, verdict: v } = submitWithValidation(input, checks);
    setFinalChecks(checks);
    setVerdict(v);
    setSubmissionId(submission.submission_id);
    setPhase('result');
  };

  return (
    <>
      <div style={{ marginBottom: 12 }}>
        <Link to={`/entries/${entry.slug}`} style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
          ← 返回 {entry.title}
        </Link>
      </div>

      <div className="page-header">
        <div>
          <h1>Submit Update · {entry.title}</h1>
          <div className="page-header-sub">
            提交后由机器自动校验。通过即发布并触发链上血缘；异常情况进入内部处理队列。
          </div>
        </div>
      </div>

      <div className="submit-form">
        {phase === 'editing' && (
          <>
            <div className="info-banner">
              <span>ℹ</span>
              <div>
                以 <strong>charlie.eth</strong> 身份提交 · <span className="did-badge">DID</span> 已绑定 · 每日上限 50 条 · 今日已用 14 条
              </div>
            </div>

            <h3 className="section-title">修订内容</h3>

            <div className="form-group">
              <label className="label">修订字段</label>
              <select className="select" value={fieldLabel} onChange={e => {
                setFieldLabel(e.target.value);
                setIsNewRow(!entry.facts.some(f => f.label === e.target.value));
              }}>
                {entry.facts.map(f => (
                  <option key={f.label} value={f.label}>{f.label}（修订）</option>
                ))}
                <option value="team_member">新增字段 · team_member</option>
                <option value="partnership">新增字段 · partnership</option>
              </select>
              {oldValue && !isNewRow && (
                <div className="form-hint">当前值：{oldValue}</div>
              )}
            </div>

            <div className="form-group">
              <label className="label">{isNewRow ? '新字段内容' : '新内容'}</label>
              <textarea className="textarea" value={newValue} onChange={e => setNewValue(e.target.value)} />
            </div>

            <h3 className="section-title" style={{ marginTop: 24 }}>来源（至少 1 条，必填证据类型）</h3>

            <div className="source-list">
              {sources.map((s, i) => (
                <div key={i} className="source-row">
                  <select
                    className="select"
                    value={s.evidence_type}
                    onChange={e => updateSource(i, { evidence_type: e.target.value as EvidenceType })}
                  >
                    {(Object.keys(EVIDENCE_LABELS) as EvidenceType[]).map(k => (
                      <option key={k} value={k}>{EVIDENCE_LABELS[k]} · {k}</option>
                    ))}
                  </select>
                  <input
                    className="input"
                    placeholder="来源 URL"
                    value={s.url}
                    onChange={e => updateSource(i, { url: e.target.value })}
                  />
                  <button className="remove-btn" onClick={() => removeSource(i)} title="删除">✕</button>
                </div>
              ))}
            </div>
            <button className="add-source-btn" onClick={addSource}>+ 新增来源</button>

            <div className="form-group" style={{ marginTop: 20 }}>
              <label className="label">备注（可选）</label>
              <textarea className="textarea" value={note} onChange={e => setNote(e.target.value)} />
            </div>

            <div className="form-actions">
              <button className="btn btn-ghost" onClick={() => nav(`/entries/${entry.slug}`)}>
                取消
              </button>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary btn-lg" onClick={handleSubmit} disabled={!canSubmit}>
                  提交并运行机器校验
                </button>
              </div>
            </div>
          </>
        )}

        {phase === 'validating' && (
          <div className="validation-panel">
            <h3 className="section-title">机器校验进行中…</h3>
            <div className="check-list">
              {runningChecks.map((c, i) => (
                <div key={c.key} className={`check-row check-${c.result}`} style={{ animationDelay: `${i * 80}ms` }}>
                  <div className="check-icon">
                    {c.result === 'pass' ? '✓' : c.result === 'fail' ? '✕' : '!'}
                  </div>
                  <div className="check-body">
                    <div className="check-label">{c.label}</div>
                    <div className="check-detail">{c.detail}</div>
                  </div>
                </div>
              ))}
              {runningChecks.length < 5 && (
                <div className="check-row check-running">
                  <div className="check-icon">
                    <div className="spinner" />
                  </div>
                  <div className="check-body">
                    <div className="check-label">执行中…</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {phase === 'result' && verdict && (
          <div className="validation-panel">
            <div className={`verdict-card verdict-${verdict.toLowerCase().replace(' ', '-')}`}>
              <div className="verdict-icon">
                {verdict === 'Accepted' ? '✓' : verdict === 'Rejected' ? '✕' : '⚠'}
              </div>
              <div>
                <div className="verdict-title">
                  {verdict === 'Accepted' && '机器审核通过，已自动发布新版本'}
                  {verdict === 'Rejected' && '机器审核驳回'}
                  {verdict === 'Needs Review' && '进入异常处理队列'}
                </div>
                <div className="verdict-sub">
                  Submission ID: <span className="mono">{submissionId}</span>
                  {verdict === 'Accepted' && ' · Lineage 异步锚定中…'}
                  {verdict === 'Needs Review' && ' · 兼职审核员预计 24h 内处理'}
                </div>
              </div>
            </div>

            <h3 className="section-title" style={{ marginTop: 20 }}>校验明细</h3>
            <div className="check-list">
              {finalChecks.map(c => (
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

            <div className="form-actions">
              <button className="btn btn-ghost" onClick={() => nav(`/entries/${entry.slug}`)}>
                返回词条
              </button>
              <button className="btn btn-primary" onClick={() => nav('/my-submissions')}>
                查看我的提交 →
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
