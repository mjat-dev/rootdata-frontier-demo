import React, { createContext, useContext, useState, useCallback } from 'react';

export type EvidenceType =
  | 'primary_document'
  | 'third_party_attested'
  | 'on_chain_truth'
  | 'self_report'
  | 'heuristic';

export const EVIDENCE_LABELS: Record<EvidenceType, string> = {
  primary_document: '一手文件',
  third_party_attested: '第三方报道',
  on_chain_truth: '链上事实',
  self_report: '自述',
  heuristic: '间接证据',
};

export type Source = {
  url: string;
  evidence_type: EvidenceType;
  added_by: string;
  label?: string;
};

export type EntryStatus = 'Published' | 'Disputed' | 'Locked' | 'Updating';
export type TrustLevel = 'Low' | 'Medium' | 'High';
export type LineageStatus = 'Pending' | 'Anchored';

export type Fact = { label: string; value: string };

export type Version = {
  version: number;
  published_at: string;
  author: string;
  changes: string;
  lineage_id: string;
  lineage_status: LineageStatus;
};

export type Entry = {
  entry_id: string;
  slug: string;
  title: string;
  type: string;
  summary: string;
  tags: string[];
  status: EntryStatus;
  trust_level: TrustLevel;
  confidence: number;
  lineage_status: LineageStatus;
  lineage_id: string;
  is_locked: boolean;
  has_conflict: boolean;
  updated_at: string;
  facts: Fact[];
  sources: Source[];
  versions: Version[];
  contributors: { name: string; did?: boolean; fields: number }[];
};

export type MachineVerdict = 'Accepted' | 'Rejected' | 'Needs Review';

export type SubmissionStatus =
  | 'Draft'
  | 'In Review'
  | 'Published'
  | 'Rejected'
  | 'Disputed';

export type MachineCheck = {
  key: string;
  label: string;
  result: 'pass' | 'fail' | 'warn';
  detail: string;
};

export type Submission = {
  submission_id: string;
  entry_id: string;
  entry_slug: string;
  entry_title: string;
  entry_type: string;
  submitted_by: string;
  submitted_at: string;
  did_bound: boolean;
  status: SubmissionStatus;
  machine_verdict: MachineVerdict;
  machine_checks: MachineCheck[];
  reject_reason?: string;
  changes: {
    field: string;
    old?: string;
    new: string;
    is_new_row?: boolean;
  }[];
  sources: Source[];
  note?: string;
  lineage_id?: string;
  lineage_status?: LineageStatus;
};

export type ToastItem = {
  id: number;
  kind: 'success' | 'info' | 'error';
  text: string;
};

export type EntrySource = 'rootdata_import' | 'community_new' | 'machine_crawled';

export const ENTRY_SOURCE_LABELS: Record<EntrySource, string> = {
  rootdata_import: 'RootData 导入',
  community_new: '社区新建',
  machine_crawled: '机器采集',
};

export type User = {
  name: string;
  did_bound: boolean;
  reputation: number;
  xny_staked: number;
  role_label: string;
  submissions_30d: number;
  pass_rate: number;
};

// Task reputation thresholds (Codatta platform reuses reputation, no new tier system)
export const TASK_THRESHOLDS = {
  confirm_fact: 0,       // 所有登录用户
  flag_fact: 5,          // 标注疑问
  edit_field: 50,        // 提交字段修订
  create_entry: 200,     // 新建词条
  review_flagged: 500,   // 参与 Needs Review 复核
} as const;

const now = () => new Date().toISOString().slice(0, 16).replace('T', ' ');

const mockEntries: Entry[] = [
  {
    entry_id: 'ent_uniswap',
    slug: 'uniswap',
    title: 'Uniswap',
    type: 'Project',
    summary: '以太坊上最大的去中心化交易协议，基于自动做市商模型。',
    tags: ['DeFi', 'DEX', 'Ethereum'],
    status: 'Published',
    trust_level: 'High',
    confidence: 0.9,
    lineage_status: 'Anchored',
    lineage_id: 'cf_0x8f4a...b912',
    is_locked: false,
    has_conflict: false,
    updated_at: '2026-04-18 14:32',
    facts: [
      { label: '成立时间', value: '2018-11' },
      { label: '创始人', value: 'Hayden Adams' },
      { label: '最新融资', value: 'Series A · $11M · a16z 领投（2020-08）' },
      { label: 'Token', value: 'UNI (0x1f98...8984)' },
      { label: '审计', value: 'Trail of Bits (2021)' },
    ],
    sources: [
      {
        url: 'https://a16z.com/2020/08/06/uniswap-series-a/',
        evidence_type: 'primary_document',
        added_by: '0xabc...12f',
        label: 'a16z 官方公告',
      },
      {
        url: 'https://etherscan.io/tx/0x4b3c...',
        evidence_type: 'on_chain_truth',
        added_by: '0xdef...a45',
        label: '链上资金流',
      },
      {
        url: 'https://techcrunch.com/2020/08/06/uniswap-a16z/',
        evidence_type: 'third_party_attested',
        added_by: 'alice.eth',
        label: 'TechCrunch 报道',
      },
    ],
    versions: [
      {
        version: 12,
        published_at: '2026-04-18 14:32',
        author: 'alice.eth',
        changes: '更新审计报告链接',
        lineage_id: 'cf_0x8f4a...b912',
        lineage_status: 'Anchored',
      },
      {
        version: 11,
        published_at: '2026-03-02 10:15',
        author: 'bob.eth',
        changes: '补充 Token 合约地址',
        lineage_id: 'cf_0x7a21...ef4d',
        lineage_status: 'Anchored',
      },
    ],
    contributors: [
      { name: 'alice.eth', did: true, fields: 8 },
      { name: 'bob.eth', did: true, fields: 5 },
      { name: '0xdef...a45', did: false, fields: 2 },
    ],
  },
  {
    entry_id: 'ent_hayden',
    slug: 'hayden-adams',
    title: 'Hayden Adams',
    type: 'Person',
    summary: 'Uniswap 创始人，前 Siemens 机械工程师。',
    tags: ['Founder', 'DeFi'],
    status: 'Published',
    trust_level: 'Medium',
    confidence: 0.6,
    lineage_status: 'Anchored',
    lineage_id: 'cf_0x5b22...af31',
    is_locked: false,
    has_conflict: false,
    updated_at: '2026-02-14 09:22',
    facts: [
      { label: '当前角色', value: 'Uniswap Labs, Founder & CEO' },
      { label: '背景', value: 'Siemens 机械工程师（前）' },
      { label: 'Twitter', value: '@haaborear' },
    ],
    sources: [
      {
        url: 'https://twitter.com/haaborear',
        evidence_type: 'self_report',
        added_by: 'alice.eth',
      },
    ],
    versions: [
      {
        version: 3,
        published_at: '2026-02-14 09:22',
        author: 'alice.eth',
        changes: '更新 Twitter handle',
        lineage_id: 'cf_0x5b22...af31',
        lineage_status: 'Anchored',
      },
    ],
    contributors: [{ name: 'alice.eth', did: true, fields: 3 }],
  },
  {
    entry_id: 'ent_a16z',
    slug: 'a16z',
    title: 'Andreessen Horowitz',
    type: 'Organization',
    summary: '知名风险投资机构，Crypto 基金活跃投资人。',
    tags: ['VC', 'Crypto Fund'],
    status: 'Published',
    trust_level: 'High',
    confidence: 0.9,
    lineage_status: 'Anchored',
    lineage_id: 'cf_0x3e88...cc12',
    is_locked: false,
    has_conflict: false,
    updated_at: '2026-04-02 11:08',
    facts: [
      { label: '类型', value: 'Venture Capital' },
      { label: '总部', value: 'Menlo Park, CA' },
      { label: '代表投资', value: 'Uniswap, Coinbase, Solana' },
    ],
    sources: [
      {
        url: 'https://a16z.com',
        evidence_type: 'primary_document',
        added_by: 'bob.eth',
      },
    ],
    versions: [
      {
        version: 5,
        published_at: '2026-04-02 11:08',
        author: 'bob.eth',
        changes: '补充代表投资',
        lineage_id: 'cf_0x3e88...cc12',
        lineage_status: 'Anchored',
      },
    ],
    contributors: [{ name: 'bob.eth', did: true, fields: 6 }],
  },
  {
    entry_id: 'ent_mystery',
    slug: 'mystery-dao',
    title: 'Mystery DAO',
    type: 'Project',
    summary: '匿名团队运营的 DeFi 治理协议，2025 年底出现的新项目。',
    tags: ['DAO', 'DeFi'],
    status: 'Disputed',
    trust_level: 'Low',
    confidence: 0.3,
    lineage_status: 'Pending',
    lineage_id: 'cf_0x2c41...a7b3',
    is_locked: false,
    has_conflict: true,
    updated_at: '2026-04-20 16:45',
    facts: [
      { label: '类型', value: 'Governance Protocol' },
      { label: '创始团队', value: '匿名（存在争议）' },
    ],
    sources: [
      {
        url: 'https://twitter.com/mysterydao',
        evidence_type: 'self_report',
        added_by: '0x001...aaa',
      },
    ],
    versions: [
      {
        version: 2,
        published_at: '2026-04-20 16:45',
        author: '0x001...aaa',
        changes: '新增项目介绍（存在冲突，待审核）',
        lineage_id: 'cf_0x2c41...a7b3',
        lineage_status: 'Pending',
      },
    ],
    contributors: [{ name: '0x001...aaa', did: false, fields: 2 }],
  },
];

const mockSubmissions: Submission[] = [
  {
    submission_id: 'sub_20250418_001',
    entry_id: 'ent_uniswap',
    entry_slug: 'uniswap',
    entry_title: 'Uniswap',
    entry_type: 'Project',
    submitted_by: 'charlie.eth',
    submitted_at: '2026-04-18 14:32',
    did_bound: true,
    status: 'Published',
    machine_verdict: 'Accepted',
    machine_checks: [
      { key: 'required', label: '必填检查', result: 'pass', detail: '标题 / 类型 / 来源均已填写' },
      { key: 'format', label: '格式检查', result: 'pass', detail: 'URL / 日期格式合法' },
      { key: 'duplicate', label: '重复检查', result: 'pass', detail: '未发现重复词条' },
      { key: 'risk', label: '风险检查', result: 'pass', detail: '无明显 spam / 广告特征' },
      { key: 'onchain', label: '链上可查', result: 'pass', detail: '审计报告 URL 存活' },
    ],
    changes: [
      { field: '审计', old: 'Trail of Bits (2021)', new: 'Trail of Bits (2021) + ConsenSys Diligence (2023)' },
    ],
    sources: [
      {
        url: 'https://consensys.net/diligence/audits/2023/uniswap-v4/',
        evidence_type: 'primary_document',
        added_by: 'charlie.eth',
        label: 'ConsenSys 审计报告',
      },
    ],
    note: '补充 2023 年审计记录',
    lineage_id: 'cf_0x8f4a...b912',
    lineage_status: 'Anchored',
  },
  {
    submission_id: 'sub_20250420_002',
    entry_id: 'ent_mystery',
    entry_slug: 'mystery-dao',
    entry_title: 'Mystery DAO',
    entry_type: 'Project',
    submitted_by: 'charlie.eth',
    submitted_at: '2026-04-20 11:20',
    did_bound: true,
    status: 'In Review',
    machine_verdict: 'Needs Review',
    machine_checks: [
      { key: 'required', label: '必填检查', result: 'pass', detail: '字段完整' },
      { key: 'format', label: '格式检查', result: 'pass', detail: '字段格式合法' },
      { key: 'duplicate', label: '重复检查', result: 'pass', detail: '未发现重复' },
      { key: 'risk', label: '风险检查', result: 'warn', detail: '与现有"匿名团队"事实存在冲突' },
      { key: 'onchain', label: '链上可查', result: 'warn', detail: '来源仅为 Telegram，无链上可查证据' },
    ],
    reject_reason: undefined,
    changes: [
      { field: '创始团队', old: '匿名（存在争议）', new: '团队主脑为 Alex Wang（前 Sushiswap 成员）' },
    ],
    sources: [
      {
        url: 'https://twitter.com/crypto_sleuth/status/123',
        evidence_type: 'heuristic',
        added_by: 'charlie.eth',
        label: '链上侦探推文',
      },
    ],
    note: '根据链上侦探分析，补充团队信息',
  },
  {
    submission_id: 'sub_20250422_003',
    entry_id: 'ent_hayden',
    entry_slug: 'hayden-adams',
    entry_title: 'Hayden Adams',
    entry_type: 'Person',
    submitted_by: 'charlie.eth',
    submitted_at: '2026-04-22 09:05',
    did_bound: true,
    status: 'Rejected',
    machine_verdict: 'Rejected',
    machine_checks: [
      { key: 'required', label: '必填检查', result: 'pass', detail: '字段完整' },
      { key: 'format', label: '格式检查', result: 'fail', detail: 'URL 不可达（HTTP 404）' },
      { key: 'duplicate', label: '重复检查', result: 'pass', detail: '—' },
      { key: 'risk', label: '风险检查', result: 'pass', detail: '—' },
      { key: 'onchain', label: '链上可查', result: 'pass', detail: '—' },
    ],
    reject_reason: '来源 URL 不可达（HTTP 404），请更换有效链接后重新提交',
    changes: [
      { field: 'Twitter', old: '@haaborear', new: '@haydenzadams' },
    ],
    sources: [
      {
        url: 'https://twitter.com/broken-link-404',
        evidence_type: 'self_report',
        added_by: 'charlie.eth',
      },
    ],
    note: '更正 Twitter handle',
  },
];

type SubmitInput = {
  entry_id: string;
  changes: Submission['changes'];
  sources: Source[];
  note?: string;
};

type Store = {
  entries: Entry[];
  submissions: Submission[];
  currentUser: { name: string; did_bound: boolean };
  toasts: ToastItem[];
  runMachineValidation: (input: SubmitInput, entry: Entry) => MachineCheck[];
  submitWithValidation: (
    input: SubmitInput,
    checks: MachineCheck[]
  ) => { submission: Submission; verdict: MachineVerdict };
  addToast: (kind: ToastItem['kind'], text: string) => void;
  removeToast: (id: number) => void;
};

const StoreContext = createContext<Store | null>(null);

function verdictFromChecks(checks: MachineCheck[]): MachineVerdict {
  if (checks.some(c => c.result === 'fail')) return 'Rejected';
  if (checks.some(c => c.result === 'warn')) return 'Needs Review';
  return 'Accepted';
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<Entry[]>(mockEntries);
  const [submissions, setSubmissions] = useState<Submission[]>(mockSubmissions);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const currentUser = { name: 'charlie.eth', did_bound: true };

  const addToast = useCallback((kind: ToastItem['kind'], text: string) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, kind, text }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const runMachineValidation: Store['runMachineValidation'] = (input, entry) => {
    const checks: MachineCheck[] = [];

    // 必填
    const hasAllFields = input.changes.every(c => c.field && c.new) && input.sources.length > 0;
    checks.push({
      key: 'required',
      label: '必填检查',
      result: hasAllFields ? 'pass' : 'fail',
      detail: hasAllFields ? '字段 / 来源均已填写' : '字段或来源缺失',
    });

    // 格式
    const allUrlsValid = input.sources.every(s => {
      try {
        const u = new URL(s.url);
        return !!u.hostname && !s.url.includes('broken');
      } catch {
        return false;
      }
    });
    checks.push({
      key: 'format',
      label: '格式检查',
      result: allUrlsValid ? 'pass' : 'fail',
      detail: allUrlsValid ? 'URL 合法且可达' : 'URL 不合法或无法解析',
    });

    // 重复
    const duplicate = input.changes.some(c => {
      const existing = entry.facts.find(f => f.label === c.field);
      return existing && existing.value === c.new;
    });
    checks.push({
      key: 'duplicate',
      label: '重复检查',
      result: duplicate ? 'fail' : 'pass',
      detail: duplicate ? '提交内容与现有值完全一致' : '未发现重复',
    });

    // 风险 + 冲突
    const isHeuristicOnly = input.sources.every(s => s.evidence_type === 'heuristic' || s.evidence_type === 'self_report');
    const conflictsWithDisputed = entry.has_conflict && input.changes.some(c => !c.is_new_row);
    checks.push({
      key: 'risk',
      label: '风险 / 冲突检查',
      result: conflictsWithDisputed ? 'warn' : (isHeuristicOnly ? 'warn' : 'pass'),
      detail: conflictsWithDisputed
        ? '该词条处于 Disputed 状态，修改需人工复核'
        : (isHeuristicOnly ? '证据类型较弱（无一手 / 链上证据），建议人工复核' : '无明显 spam / 冲突'),
    });

    // 链上
    const hasOnchain = input.sources.some(s => s.evidence_type === 'on_chain_truth' || s.evidence_type === 'primary_document');
    checks.push({
      key: 'onchain',
      label: '链上 / 一手证据',
      result: hasOnchain ? 'pass' : 'warn',
      detail: hasOnchain ? '存在一手或链上证据' : '缺少链上 / 一手证据',
    });

    return checks;
  };

  const submitWithValidation: Store['submitWithValidation'] = (input, checks) => {
    const entry = entries.find(e => e.entry_id === input.entry_id)!;
    const verdict = verdictFromChecks(checks);
    const submittedAt = now();
    const submissionId = 'sub_' + Date.now().toString(36);

    const baseSubmission: Submission = {
      submission_id: submissionId,
      entry_id: entry.entry_id,
      entry_slug: entry.slug,
      entry_title: entry.title,
      entry_type: entry.type,
      submitted_by: currentUser.name,
      submitted_at: submittedAt,
      did_bound: currentUser.did_bound,
      status: 'In Review',
      machine_verdict: verdict,
      machine_checks: checks,
      changes: input.changes,
      sources: input.sources,
      note: input.note,
    };

    if (verdict === 'Accepted') {
      const newLineageId = 'cf_0x' + Math.random().toString(16).slice(2, 6) + '...' + Math.random().toString(16).slice(2, 6);
      const publishedSub: Submission = {
        ...baseSubmission,
        status: 'Published',
        lineage_id: newLineageId,
        lineage_status: 'Pending',
      };
      setSubmissions(prev => [publishedSub, ...prev]);

      // 直接合并到词条
      setEntries(prev =>
        prev.map(e => {
          if (e.entry_id !== entry.entry_id) return e;
          const nextVersion = (e.versions[0]?.version || 0) + 1;
          const updatedFacts = e.facts.map(f => {
            const change = input.changes.find(c => c.field === f.label && !c.is_new_row);
            return change ? { ...f, value: change.new } : f;
          });
          const addedFacts = input.changes
            .filter(c => c.is_new_row)
            .map(c => ({ label: c.field, value: c.new }));
          return {
            ...e,
            facts: [...updatedFacts, ...addedFacts],
            sources: [...e.sources, ...input.sources],
            updated_at: submittedAt,
            lineage_status: 'Pending',
            lineage_id: newLineageId,
            trust_level: 'High',
            confidence: 0.9,
            versions: [
              {
                version: nextVersion,
                published_at: submittedAt,
                author: currentUser.name,
                changes: input.note || '机器审核通过自动发布',
                lineage_id: newLineageId,
                lineage_status: 'Pending',
              },
              ...e.versions,
            ],
            contributors: (() => {
              const existing = e.contributors.find(c => c.name === currentUser.name);
              if (existing) {
                return e.contributors.map(c =>
                  c.name === currentUser.name ? { ...c, fields: c.fields + input.changes.length } : c
                );
              }
              return [...e.contributors, { name: currentUser.name, did: currentUser.did_bound, fields: input.changes.length }];
            })(),
          };
        })
      );

      addToast('success', '机器审核通过，已自动发布新版本');

      // 异步模拟 Lineage Anchoring
      setTimeout(() => {
        setEntries(prev =>
          prev.map(e =>
            e.entry_id === entry.entry_id ? { ...e, lineage_status: 'Anchored' as LineageStatus } : e
          )
        );
        setEntries(prev =>
          prev.map(e =>
            e.entry_id === entry.entry_id
              ? {
                  ...e,
                  versions: e.versions.map((v, i) =>
                    i === 0 ? { ...v, lineage_status: 'Anchored' as LineageStatus } : v
                  ),
                }
              : e
          )
        );
        setSubmissions(prev =>
          prev.map(s =>
            s.submission_id === submissionId ? { ...s, lineage_status: 'Anchored' as LineageStatus } : s
          )
        );
        addToast('info', 'Codatta Lineage 已 Anchored');
      }, 2500);

      return { submission: publishedSub, verdict };
    }

    if (verdict === 'Rejected') {
      const failedCheck = checks.find(c => c.result === 'fail');
      const rejectedSub: Submission = {
        ...baseSubmission,
        status: 'Rejected',
        reject_reason: failedCheck?.detail || '未通过机器校验',
      };
      setSubmissions(prev => [rejectedSub, ...prev]);
      addToast('error', `机器审核驳回：${failedCheck?.detail || '未通过校验'}`);
      return { submission: rejectedSub, verdict };
    }

    // Needs Review
    const reviewSub: Submission = {
      ...baseSubmission,
      status: 'In Review',
    };
    setSubmissions(prev => [reviewSub, ...prev]);
    addToast('info', '已进入异常处理队列，预计 24 小时内处理');
    return { submission: reviewSub, verdict };
  };

  return (
    <StoreContext.Provider
      value={{
        entries,
        submissions,
        currentUser,
        toasts,
        runMachineValidation,
        submitWithValidation,
        addToast,
        removeToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const s = useContext(StoreContext);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
