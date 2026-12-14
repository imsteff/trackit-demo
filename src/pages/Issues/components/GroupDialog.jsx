import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '../../../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Checkbox } from '../../../components/ui/checkbox';
import { Skeleton } from '../../../components/ui/skeleton';

export default function GroupDialog({
  open,
  onOpenChange,
  count,
  groups = [],
  groupsLoading = false,
  onAddToGroup,
  onCreateGroup,
}) {
  const [targetId, setTargetId] = useState('');
  const [name, setName] = useState('');
  const [shareDept, setShareDept] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) {
      setTargetId('');
      setName('');
      setShareDept(false);
      setBusy(false);
    }
  }, [open]);

  const addExisting = async () => {
    if (!targetId || busy) return;
    setBusy(true);
    try {
      await onAddToGroup?.(Number(targetId));
      onOpenChange(false);
    } catch {
      return;
    } finally {
      setBusy(false);
    }
  };

  const createNew = async () => {
    const label = name.trim();
    if (!label || busy) return;
    setBusy(true);
    try {
      await onCreateGroup?.(label, shareDept);
      onOpenChange(false);
    } catch {
      return;
    } finally {
      setBusy(false);
    }
  };

  const selected = groups.find((g) => String(g.id) === String(targetId));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[380px] max-w-[calc(100vw-32px)] rounded-[14px] bg-surface border border-line shadow-[0_24px_60px_rgba(15,23,42,0.25)] p-0 overflow-hidden">
        <DialogHeader className="px-[18px] pt-[16px] pb-[12px] border-b border-line-soft">
          <DialogTitle className="flex items-center gap-[8px]">
            <i className="ti ti-folder-plus text-[16px] text-brand" />
            Add {count} {count === 1 ? 'ticket' : 'tickets'} to a group
          </DialogTitle>
          <DialogDescription>
            Pick an existing group or create a new one.
          </DialogDescription>
        </DialogHeader>

        <div className="px-[18px] py-[14px] flex flex-col gap-[10px]">
          {groupsLoading ? (
            <div className="flex flex-col gap-[8px]">
              <Skeleton className="h-[36px] w-full rounded-[8px]" />
              <Skeleton className="h-[36px] w-[120px] rounded-[8px] self-end" />
            </div>
          ) : groups.length > 0 ? (
            <>
              <Select value={targetId} onValueChange={setTargetId}>
                <SelectTrigger
                  aria-label="Existing group"
                  className="w-full rounded-[8px] border border-line bg-surface pl-[13px] pr-[11px] py-[9px] h-auto text-[13px] text-ink"
                >
                  <SelectValue placeholder="Choose an existing group...">
                    {selected ? selected.label : undefined}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {groups.map((g) => (
                    <SelectItem key={g.id} value={String(g.id)}>
                      {g.label}{!g.mine && g.owner ? ` (by ${g.owner})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <button
                type="button"
                onClick={addExisting}
                disabled={!targetId || busy}
                className="self-end rounded-[8px] bg-brand hover:bg-brand-hover text-white
                           px-[14px] py-[8px] text-[12.5px] font-semibold
                           transition-[background-color,opacity] duration-150
                           disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Add to group
              </button>
            </>
          ) : (
            <p className="text-[12px] text-subtle">No groups yet. Create your first one below.</p>
          )}
        </div>

        <div className="px-[18px] py-[14px] border-t border-line-soft bg-canvas flex flex-col gap-[10px]">
          <span className="text-[10px] font-bold uppercase tracking-[0.7px] text-faint">New group</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') createNew(); }}
            placeholder='Name the group, e.g. "TGXI issues"'
            className="w-full rounded-[8px] border border-line bg-surface px-[11px] py-[8px]
                       text-[12.5px] text-ink placeholder:text-faint outline-none
                       transition-[border-color,box-shadow] duration-150
                       focus:border-brand focus:shadow-[0_0_0_3px_rgba(250,154,33,0.15)]"
          />
          <div className="flex items-center gap-[9px]">
            <label className="flex items-center gap-[8px] select-none cursor-pointer flex-1 min-w-0">
              <Checkbox checked={shareDept} onCheckedChange={(v) => setShareDept(v === true)} />
              <span className="text-[12px] text-ink-soft truncate">Share with my department</span>
            </label>
            <button
              type="button"
              onClick={createNew}
              disabled={!name.trim() || busy}
              className="shrink-0 rounded-[8px] bg-brand hover:bg-brand-hover text-white
                         px-[14px] py-[8px] text-[12.5px] font-semibold
                         transition-[background-color,opacity] duration-150
                         disabled:opacity-45 disabled:cursor-not-allowed"
            >
              Create group
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
