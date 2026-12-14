import { useEffect, useState } from 'react';
import Topbar from '../../components/layout/Topbar';
import PriorityIcon from '../../components/common/PriorityIcon';
import settingsService from '../../services/settingsService';
import { SkeletonFormRows } from '../../components/common/Skeletons';

const ROWS = [
  { key: 'P1', label: 'High', hint: 'Critical / urgent' },
  { key: 'P2', label: 'Medium', hint: 'Standard' },
  { key: 'P3', label: 'Low', hint: 'Minor / non-blocking' },
];

export default function SettingsPage() {
  const [dept, setDept] = useState('');
  const [targets, setTargets] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    settingsService.getSla()
      .then((d) => { setDept(d.department); setTargets(d.targets); })
      .catch(() => setMsg({ type: 'error', text: 'Could not load SLA settings.' }))
      .finally(() => setLoading(false));
  }, []);

  const setValue = (key, raw) => {
    setMsg(null);
    setTargets((t) => ({ ...t, [key]: raw === '' ? '' : Math.max(0, parseInt(raw) || 0) }));
  };

  const save = async () => {
    for (const r of ROWS) {
      const n = Number(targets[r.key]);
      if (!Number.isInteger(n) || n < 1 || n > 60) {
        setMsg({ type: 'error', text: `${r.key} must be a whole number of days between 1 and 60.` });
        return;
      }
    }
    setSaving(true);
    setMsg(null);
    try {
      const d = await settingsService.updateSla(targets);
      setTargets(d.targets);
      setMsg({ type: 'success', text: 'SLA targets saved.' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Topbar title="Settings" sub="SLA targets and preferences" />
      <div className="flex-1 overflow-y-auto scrollbar-app p-6">
        <div className="max-w-[560px] rounded-[12px] border border-line bg-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-line-soft">
            <h2 className="text-[14px] font-bold text-ink flex items-center gap-[7px]">
              <i className="ti ti-clock-hour-4 text-brand text-[16px]" />
              SLA Targets
            </h2>
            <p className="text-[12px] text-subtle mt-[3px]">
              Resolution targets in working days for {dept || 'your department'}. Counted within business hours only.
            </p>
          </div>

          {loading ? (
            <SkeletonFormRows rows={ROWS.length} />
          ) : !targets ? (
            <div className="px-5 py-10 text-center text-[12px] text-faint">No settings available.</div>
          ) : (
            <>
              <div className="divide-y divide-line-soft">
                {ROWS.map((r) => (
                  <div key={r.key} className="flex items-center gap-3 px-5 py-[14px]">
                    <PriorityIcon priority={r.key} size={17} />
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-semibold text-ink">{r.key} · {r.label}</div>
                      <div className="text-[11px] text-faint">{r.hint}</div>
                    </div>
                    <div className="flex items-center gap-[8px]">
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={targets[r.key]}
                        onChange={(e) => setValue(r.key, e.target.value)}
                        className="w-[70px] h-[34px] text-center text-[13px] font-semibold text-ink bg-canvas
                                   border border-line rounded-[7px] outline-none focus:border-brand transition-colors"
                      />
                      <span className="text-[12px] text-subtle w-[64px]">working days</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between gap-3 px-5 py-4 border-t border-line-soft bg-canvas">
                <span className={`text-[12px] ${msg?.type === 'error' ? 'text-danger-ink' : msg?.type === 'success' ? 'text-[#16a34a] dark:text-[#4ade80]' : 'text-subtle'}`}>
                  {msg?.text || 'Applies to new SLA calculations across tickets and reports.'}
                </span>
                <button
                  onClick={save}
                  disabled={saving}
                  className="inline-flex items-center gap-[6px] bg-brand hover:bg-brand-hover text-white rounded-[8px]
                             px-[16px] py-[8px] text-[12px] font-semibold transition-colors disabled:opacity-50"
                >
                  <i className="ti ti-device-floppy text-[14px]" />
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
