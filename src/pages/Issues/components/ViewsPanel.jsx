import { useState } from 'react';
import { visibleViews } from './views';
import { useAuth } from '../../../context/AuthContext';
import { useSavedOrder } from '../../../hooks/useSavedOrder';
import { Sortable } from '../../../components/ui/sortable';
import { TooltipProvider } from '../../../components/ui/tooltip';
import { Skeleton } from '../../../components/ui/skeleton';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import ViewItem from './ViewItem';
import ViewRow from './ViewRow';
import GroupMenu from './GroupMenu';

function savedIcon(v) {
  if (!v.mine) return 'ti-users';
  return v.shared ? 'ti-users' : 'ti-bookmark';
}

function groupIcon(g) {
  if (!g.mine) return 'ti-users';
  return g.shared ? 'ti-users' : 'ti-folder';
}

const sharedBy = (item) => (!item.mine && item.owner ? `Shared by ${item.owner}` : undefined);

function SectionLabel({ children }) {
  return (
    <>
      <div className="h-px bg-line my-[10px] mx-[5px]" />
      <span className="px-[13px] pb-[4px] text-[9.5px] font-bold uppercase tracking-[0.7px] text-faint">
        {children}
      </span>
    </>
  );
}

function GroupsSkeleton() {
  return (
    <div className="flex flex-col gap-[7px] px-[13px] py-[5px]">
      {[0, 1].map((i) => (
        <div key={i} className="flex items-center gap-[9px]">
          <Skeleton className="w-[14px] h-[14px] rounded-full" />
          <Skeleton className="h-[11px] flex-1 rounded-[4px]" />
        </div>
      ))}
    </div>
  );
}

export default function ViewsPanel({
  activeView,
  onSelectView,
  counts = {},
  savedViews = [],
  onDeleteView,
  onToggleShare,
  groups = [],
  groupsLoading = false,
  onDeleteGroup,
  onToggleShareGroup,
}) {
  const { isIT } = useAuth();
  const { sortBy, reorder } = useSavedOrder('trackit.viewOrder');
  const views = sortBy('views', visibleViews(isIT));
  const saved = sortBy('saved', savedViews);
  const ordered = sortBy('groups', groups);

  const [confirmGroup, setConfirmGroup] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!confirmGroup || deleting) return;
    setDeleting(true);
    try {
      const ok = await onDeleteGroup?.(confirmGroup.key);
      if (ok !== false) setConfirmGroup(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <TooltipProvider delayDuration={200} skipDelayDuration={400}>
      <nav
        aria-label="Ticket views"
        className="h-full w-full flex flex-col bg-canvas overflow-hidden"
      >
        <div className="px-[10px] h-[64px] shrink-0 flex items-center">
          <div className="flex items-center gap-[6px] w-full px-[11px] py-[8px] rounded-[8px] bg-line">
            <i className="ti ti-chevron-down text-[13px] text-ink-soft" />
            <span className="text-[10px] font-bold uppercase tracking-[0.7px] text-ink-soft">Ticket Views</span>
          </div>
        </div>

        <div className="flex-1 scrollbar-app overflow-y-auto px-[8px] pb-3 flex flex-col gap-[1px]">
          <Sortable items={views.map((v) => v.key)} onReorder={reorder('views')}>
            {views.map((v) => (
              <ViewRow key={v.key} id={v.key} label={v.label}>
                <ViewItem
                  view={v}
                  active={activeView === v.key}
                  count={v.countKey ? counts[v.countKey] : undefined}
                  onSelect={onSelectView}
                />
              </ViewRow>
            ))}
          </Sortable>

          {saved.length > 0 && (
            <>
              <SectionLabel>Saved</SectionLabel>
              <Sortable items={saved.map((v) => v.key)} onReorder={reorder('saved')}>
                {saved.map((v) => {
                  const active = activeView === v.key;
                  return (
                    <ViewRow key={v.key} id={v.key} label={v.label} tooltip={sharedBy(v)}>
                      <ViewItem
                        view={{ ...v, icon: savedIcon(v) }}
                        active={active}
                        onSelect={onSelectView}
                      />
                      {v.mine && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); onToggleShare?.(v.key); }}
                            aria-label={v.shared ? `Stop sharing ${v.label}` : `Share ${v.label} with your department`}
                            className={
                              'absolute right-[26px] w-[18px] h-[18px] rounded-[5px] flex items-center justify-center ' +
                              'transition-[opacity,color,background-color] duration-150 ' +
                              (active
                                ? 'text-white opacity-100 hover:bg-white/20'
                                : v.shared
                                  ? 'text-brand opacity-100 hover:bg-line hover:text-brand-hover'
                                  : 'text-faint opacity-0 group-hover/row:opacity-100 hover:bg-line hover:text-ink')
                            }
                          >
                            <i className={`ti ${v.shared ? 'ti-users' : 'ti-user-share'} text-[12px]`} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); onDeleteView?.(v.key); }}
                            aria-label={`Delete view ${v.label}`}
                            className={
                              'absolute right-[6px] w-[18px] h-[18px] rounded-[5px] flex items-center justify-center ' +
                              'opacity-0 group-hover/row:opacity-100 transition-[opacity,color,background-color] duration-150 ' +
                              (active ? 'text-white hover:bg-white/20' : 'text-faint hover:bg-line hover:text-[#dc2626]')
                            }
                          >
                            <i className="ti ti-x text-[11px]" />
                          </button>
                        </>
                      )}
                    </ViewRow>
                  );
                })}
              </Sortable>
            </>
          )}

          {(groupsLoading || groups.length > 0) && (
            <>
              <SectionLabel>Groups</SectionLabel>
              {groupsLoading ? (
                <GroupsSkeleton />
              ) : (
                <Sortable items={ordered.map((g) => g.key)} onReorder={reorder('groups')}>
                  {ordered.map((g) => {
                    const active = activeView === g.key;
                    return (
                      <ViewRow
                        key={g.key}
                        id={g.key}
                        label={g.label}
                        tooltip={sharedBy(g)}
                        className={
                          g.mine
                            ? '[&:hover>button:first-child>span:last-child]:opacity-0 [&:has([data-state=open])>button:first-child>span:last-child]:opacity-0'
                            : ''
                        }
                      >
                        <ViewItem
                          view={{ ...g, icon: groupIcon(g) }}
                          active={active}
                          count={g.count}
                          onSelect={onSelectView}
                        />
                        {g.mine && (
                          <GroupMenu
                            group={g}
                            active={active}
                            onToggleShare={onToggleShareGroup}
                            onDelete={setConfirmGroup}
                          />
                        )}
                      </ViewRow>
                    );
                  })}
                </Sortable>
              )}
            </>
          )}
        </div>
      </nav>

      <ConfirmDialog
        open={!!confirmGroup}
        onOpenChange={(open) => { if (!open) setConfirmGroup(null); }}
        title="Delete this group?"
        description={
          confirmGroup
            ? `"${confirmGroup.label}" will be removed${confirmGroup.shared ? ' for everyone in your department' : ''}. The tickets in it are not affected.`
            : ''
        }
        confirmLabel="Delete group"
        busyLabel="Deleting..."
        destructive
        busy={deleting}
        onConfirm={confirmDelete}
      />
    </TooltipProvider>
  );
}
