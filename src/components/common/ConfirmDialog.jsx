import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../ui/dialog';
import { cn } from '@/lib/utils';

// Small confirm step for actions that should not fire on a single click
// (delete, discard, transfer). While `busy` is true the dialog cannot be
// dismissed, so a slow request cannot be double-submitted or abandoned.
//
//   <ConfirmDialog
//     open={!!target}
//     onOpenChange={(o) => { if (!o) setTarget(null); }}
//     title="Delete this group?"
//     description="..."
//     confirmLabel="Delete group"
//     destructive
//     busy={deleting}
//     onConfirm={handleDelete}
//   />
export default function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  icon,
  confirmLabel = 'Confirm',
  busyLabel = 'Working...',
  cancelLabel = 'Cancel',
  destructive = false,
  busy = false,
  onConfirm,
}) {
  const iconName = icon || (destructive ? 'ti-trash' : 'ti-help-circle');

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next && busy) return; onOpenChange?.(next); }}>
      <DialogContent
        hideClose
        className="w-[380px] max-w-[calc(100vw-32px)] rounded-[14px] bg-surface border border-line shadow-[0_24px_60px_rgba(15,23,42,0.25)] p-0 overflow-hidden"
      >
        <DialogHeader className="px-[18px] pt-[16px] pb-[12px] border-b border-line-soft">
          <DialogTitle className="flex items-center gap-[8px]">
            <i className={cn('ti text-[16px]', iconName, destructive ? 'text-[#dc2626]' : 'text-brand')} />
            {title}
          </DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <DialogFooter className="px-[18px] py-[14px] border-t border-line-soft bg-canvas">
          <button
            type="button"
            onClick={() => onOpenChange?.(false)}
            disabled={busy}
            className="rounded-[8px] border border-line bg-surface text-ink-soft hover:bg-line hover:text-ink
                       px-[14px] py-[8px] text-[12.5px] font-semibold transition-colors
                       disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={cn(
              'inline-flex items-center gap-[6px] rounded-[8px] text-white px-[14px] py-[8px] text-[12.5px] font-semibold',
              'transition-colors disabled:opacity-45 disabled:cursor-not-allowed',
              destructive ? 'bg-[#dc2626] hover:bg-[#b91c1c]' : 'bg-brand hover:bg-brand-hover',
            )}
          >
            <i className={cn('ti text-[13px]', busy ? 'ti-loader-2 animate-spin' : iconName)} />
            {busy ? busyLabel : confirmLabel}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
