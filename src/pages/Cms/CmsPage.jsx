import { useState, useEffect, useCallback, useMemo } from 'react';
import Topbar from '../../components/layout/Topbar';
import ScrollArea from '../../components/common/ScrollArea';
import cmsService from '../../services/cmsService';
import notify from '../../lib/notify';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { SkeletonTableRows } from '../../components/common/Skeletons';

const StatusTag = ({ active }) => (
  <span
    className={
      'inline-flex items-center gap-[5px] px-[9px] py-[3px] rounded-full text-[11px] font-semibold ' +
      (active
        ? 'bg-[#f0fdf4] text-[#15803d] dark:bg-[#12271a] dark:text-[#4ade80]'
        : 'bg-[#f8fafc] text-[#64748b] dark:bg-[#1e242e] dark:text-[#9aa4b2]')
    }
  >
    <span className={`w-[5px] h-[5px] rounded-full ${active ? 'bg-[#22c55e]' : 'bg-[#94a3b8]'}`} />
    {active ? 'Active' : 'Inactive'}
  </span>
);

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={
        'relative inline-flex h-[22px] w-[40px] shrink-0 items-center rounded-full transition-colors outline-none ' +
        'focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1 ' +
        (checked ? 'bg-brand' : 'bg-line')
      }
    >
      <span
        className={
          'inline-block h-[16px] w-[16px] rounded-full bg-white shadow transition-transform ' +
          (checked ? 'translate-x-[21px]' : 'translate-x-[3px]')
        }
      />
    </button>
  );
}

function EditDialog({ open, onOpenChange, noun, initial, onSave }) {
  const [name, setName] = useState('');
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const isEdit = !!initial?.id;

  useEffect(() => {
    if (open) {
      setName(initial?.name || '');
      setActive(initial ? initial.active : true);
    }
  }, [open, initial]);

  const submit = async () => {
    const clean = name.trim();
    if (!clean) return;
    setSaving(true);
    try {
      await onSave({ name: clean, active });
      onOpenChange(false);
    } catch {

    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !saving && onOpenChange(v)}>
      <DialogContent className="w-[420px] max-w-[92vw] bg-surface border border-line rounded-[12px] p-5">
        <DialogHeader>
          <DialogTitle>{isEdit ? `Edit ${noun}` : `Add ${noun}`}</DialogTitle>
          <DialogDescription>{isEdit ? `Update this ${noun.toLowerCase()}'s name or status.` : `Create a new ${noun.toLowerCase()}.`}</DialogDescription>
        </DialogHeader>

        <div className="mt-4 flex flex-col gap-4">
          <div className="flex flex-col gap-[6px]">
            <label className="text-[11px] font-bold uppercase tracking-[0.5px] text-faint">{noun} Name</label>
            <input
              value={name}
              autoFocus
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') submit(); }}
              placeholder={`Enter ${noun.toLowerCase()} name`}
              className="w-full bg-canvas border border-line rounded-[7px] py-[8px] px-[10px] text-ink text-[13px] outline-none focus:border-brand focus:bg-surface placeholder:text-faint"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[13px] font-medium text-ink">Active</span>
              <span className="text-[11px] text-faint">Inactive items are hidden from ticket forms.</span>
            </div>
            <Toggle checked={active} onChange={setActive} />
          </div>
        </div>

        <DialogFooter className="mt-6">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={saving}
            className="px-[14px] py-[8px] rounded-[7px] text-[13px] font-medium text-subtle hover:text-ink hover:bg-canvas transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={saving || !name.trim()}
            className="px-[16px] py-[8px] rounded-[7px] text-[13px] font-medium bg-brand text-white hover:bg-brand-hover transition-colors disabled:opacity-60 flex items-center gap-[6px]"
          >
            {saving && <i className="ti ti-loader-2 animate-spin text-[14px]" />}
            {isEdit ? 'Save Changes' : `Add ${noun}`}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const STATUS_FILTERS = ['all', 'active', 'inactive'];
const cmsThCls = 'text-left font-semibold text-subtle text-[11px] uppercase tracking-wide py-[9px] sticky top-0 z-10 bg-canvas border-b border-line';

function EntityCard({ noun, plural, icon, items, loading, onAdd, onEdit }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      if (status === 'active' && !it.active) return false;
      if (status === 'inactive' && it.active) return false;
      if (q && !it.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, query, status]);

  const activeFilter = status !== 'all' || query.trim();

  return (
    <div className="bg-surface border border-line rounded-[10px] overflow-hidden flex flex-col">
      <div className="border-b border-line">
        <div className="px-[14px] py-[10px] flex items-center justify-between">
          <div className="flex items-center gap-[8px]">
            <i className={`ti ${icon} text-[16px] text-brand`} />
            <span className="text-[13px] font-bold text-ink">{plural}</span>
            {!loading && (
              <span className="text-[11px] text-faint">
                ({filtered.length}{filtered.length !== items.length ? ` of ${items.length}` : ''})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onAdd}
            className="px-[10px] py-[6px] rounded-[7px] text-[12px] font-medium bg-brand text-white hover:bg-brand-hover transition-colors flex items-center gap-[5px]"
          >
            <i className="ti ti-plus text-[13px]" />
            Add {noun}
          </button>
        </div>
        <div className="px-[14px] pb-[10px] flex items-center gap-[8px]">
          <div className="relative flex-1">
            <i className="ti ti-search absolute left-[9px] top-1/2 -translate-y-1/2 text-[13px] text-faint" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoComplete="off"
              placeholder={`Search ${plural.toLowerCase()}…`}
              className="w-full bg-canvas border border-line rounded-[7px] py-[6px] pl-[28px] pr-[26px] text-[12.5px] text-ink outline-none focus:border-brand placeholder:text-faint"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-[6px] top-1/2 -translate-y-1/2 text-faint hover:text-ink"
              >
                <i className="ti ti-x text-[13px]" />
              </button>
            )}
          </div>
          <div className="flex items-center rounded-[7px] border border-line bg-canvas p-[2px]">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={
                  'px-[9px] py-[4px] rounded-[5px] text-[11px] font-medium capitalize transition-colors ' +
                  (status === s ? 'bg-brand text-white' : 'text-subtle hover:text-ink')
                }
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="overflow-auto max-h-[420px] scrollbar-app">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-canvas">
              <th className={`${cmsThCls} pl-[14px] pr-3`}>Name</th>
              <th className={`${cmsThCls} px-3 w-[110px]`}>Status</th>
              <th className={`${cmsThCls} px-3 w-[60px]`} />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <SkeletonTableRows rows={6} cols={3} />
            ) : items.length === 0 ? (
              <tr><td colSpan={3} className="text-center py-10 text-faint text-[13px]">No {plural.toLowerCase()} yet</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={3} className="text-center py-10 text-faint text-[13px]">No {activeFilter ? 'matches' : plural.toLowerCase()} found</td></tr>
            ) : (
              filtered.map((it) => (
                <tr key={it.id} className="border-b border-line-soft hover:bg-canvas group">
                  <td className="px-[14px] py-[10px] text-[13px] text-ink-soft">{it.name}</td>
                  <td className="px-3 py-[10px]"><StatusTag active={it.active} /></td>
                  <td className="px-3 py-[10px] text-right">
                    <button
                      type="button"
                      onClick={() => onEdit(it)}
                      aria-label={`Edit ${it.name}`}
                      className="w-[28px] h-[28px] rounded-[6px] inline-flex items-center justify-center text-subtle hover:text-brand hover:bg-brand-tint transition-colors"
                    >
                      <i className="ti ti-pencil text-[14px]" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function CmsPage() {
  const [categories, setCategories] = useState([]);
  const [devices, setDevices] = useState([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [loadingDevs, setLoadingDevs] = useState(true);
  const [dialog, setDialog] = useState({ open: false, kind: null, item: null });

  const loadCategories = useCallback(() => {
    setLoadingCats(true);
    cmsService.getCategories().then(setCategories).catch(console.error).finally(() => setLoadingCats(false));
  }, []);
  const loadDevices = useCallback(() => {
    setLoadingDevs(true);
    cmsService.getDevices().then(setDevices).catch(console.error).finally(() => setLoadingDevs(false));
  }, []);

  useEffect(() => { loadCategories(); loadDevices(); }, [loadCategories, loadDevices]);

  const openAdd = (kind) => setDialog({ open: true, kind, item: null });
  const openEdit = (kind, item) => setDialog({ open: true, kind, item });
  const setOpen = (v) => setDialog((d) => ({ ...d, open: v }));

  const isCategory = dialog.kind === 'category';
  const noun = isCategory ? 'Category' : 'Device';

  const handleSave = async (payload) => {
    const editing = !!dialog.item?.id;
    const svc = isCategory
      ? (editing ? () => cmsService.updateCategory(dialog.item.id, payload) : () => cmsService.createCategory(payload))
      : (editing ? () => cmsService.updateDevice(dialog.item.id, payload) : () => cmsService.createDevice(payload));

    await notify.promise(svc(), {
      loading: editing ? `Saving ${noun.toLowerCase()}…` : `Adding ${noun.toLowerCase()}…`,
      success: { title: editing ? `${noun} updated.` : `${noun} added.`, description: `"${payload.name}" ${editing ? 'was saved' : 'is now available'}.` },
      error: (err) => ({ title: `Couldn't save the ${noun.toLowerCase()}.`, description: err?.response?.data?.message || 'Please check the name and try again.' }),
    });

    if (isCategory) loadCategories(); else loadDevices();
  };

  return (
    <>
      <Topbar title="CMS" sub="Ticket categories and device catalog" />
      <ScrollArea className="flex-1 p-[20px_24px]">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-[16px]">
          <EntityCard
            noun="Category"
            plural="Categories"
            icon="ti-category"
            items={categories}
            loading={loadingCats}
            onAdd={() => openAdd('category')}
            onEdit={(it) => openEdit('category', it)}
          />
          <EntityCard
            noun="Device"
            plural="Devices"
            icon="ti-devices"
            items={devices}
            loading={loadingDevs}
            onAdd={() => openAdd('device')}
            onEdit={(it) => openEdit('device', it)}
          />
        </div>
      </ScrollArea>

      <EditDialog
        open={dialog.open}
        onOpenChange={setOpen}
        noun={noun}
        initial={dialog.item}
        onSave={handleSave}
      />
    </>
  );
}
