import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTickets, useCounts } from '../../hooks/useTickets';
import { usePersistentState } from '../../hooks/usePersistentState';
import { useSavedViews } from '../../hooks/useSavedViews';
import savedViewService from '../../services/savedViewService';
import { useTicketGroups } from '../../hooks/useTicketGroups';
import ticketGroupService from '../../services/ticketGroupService';
import notify from '../../lib/notify';

import ViewsPanel from './components/ViewsPanel';
import TicketListPane from './components/TicketListPane';
import PaneDivider from './components/PaneDivider';
import ListRail from './components/ListRail';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonTicketDetail } from '../../components/common/Skeletons';
import { DEFAULT_VIEW, getView } from './components/views';
import { EMPTY_FILTERS } from './components/TicketFilters';

import TicketDetailPage from '../TicketDetail/TicketDetailPage';
import AllTicketsView from './AllTicketsView';

const VIEWS_W = 190;
const LIST_W = 320;
const SHADOW_PAD = 22;

export default function TicketsShell() {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isIT = user?.dept_status === 0;
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();

  const [activeView, setActiveView] = usePersistentState('trackit.view', DEFAULT_VIEW);
  const [viewsCollapsed, setViewsCollapsed] = usePersistentState('trackit.viewsCollapsed', false);
  const [listCollapsed, setListCollapsed] = useState(false);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = usePersistentState('trackit.filters', EMPTY_FILTERS);
  const { views: savedViews, reload: reloadViews, setViews: setSavedViews } = useSavedViews();
  const { groups, loading: groupsLoading, reload: reloadGroups, setGroups } = useTicketGroups();
  const [selectMode, setSelectMode] = useState(false);
  const [selectedTickets, setSelectedTickets] = useState([]);

  useEffect(() => {
    setSearch(searchParams.get('q') || '');
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (pathname === '/tickets') setListCollapsed(false);
  }, [pathname]);

  useEffect(() => {
    setListCollapsed(false);
    setSelectMode(false);
    setSelectedTickets([]);
  }, [activeView]);

  useEffect(() => {
    if (isIT && activeView === 'p1') setActiveView(DEFAULT_VIEW);
  }, [isIT, activeView]); // eslint-disable-line react-hooks/exhaustive-deps

  const view = getView(activeView);

  const saved = savedViews.find((v) => v.key === activeView);
  const activeGroup = activeView.startsWith('group:') ? groups.find((g) => g.key === activeView) : null;
  const effectiveFilters = saved ? saved.filters : filters;

  const params = useMemo(() => {
    const p = { search, page: 1, limit: 100, sortBy: '', sortDir: 'desc', ...(saved || activeGroup ? {} : view.params) };
    if (activeGroup) p.group = activeGroup.id;
    const f = effectiveFilters || EMPTY_FILTERS;
    if (f.status) p.status = f.status;
    if (f.priority && !isIT) p.priority = f.priority;
    if (f.type) p.type = f.type;
    if (f.assignee === '__mine__') p.mine = 1;
    if (f.assignee === '__none__') p.unassigned = 1;
    return p;
  }, [search, view, saved, activeGroup, effectiveFilters, isIT]);

  const { tickets, loading, refetch: refetchList } = useTickets(params);
  const { counts, refetch: refetchCounts } = useCounts();

  const refreshQueue = () => { refetchList(); refetchCounts(); };

  const mergedCounts = counts;

  const selectTicket = (id) => navigate(`/tickets/${id}`);

  const selectView = (key) => {
    setActiveView(key);
    if (ticketId) navigate('/tickets');
  };

  const saveView = async (name, f, shared) => {
    try {
      const created = await notify.promise(
        savedViewService.create({ label: name, filters: f, shared }),
        {
          loading: 'Saving view…',
          success: {
            title: 'View saved.',
            description: shared ? 'Shared with your department.' : 'Saved to your views.',
          },
          error: { title: "Couldn't save the view.", description: 'Please try again.' },
        },
      );
      setSavedViews((prev) => [...prev, created]);
      setActiveView(created.key);
    } catch {
      reloadViews();
    }
  };

  const deleteView = async (key) => {
    const target = savedViews.find((v) => v.key === key);
    if (!target) return;
    setSavedViews((prev) => prev.filter((v) => v.key !== key));
    if (activeView === key) setActiveView(DEFAULT_VIEW);
    try {
      await savedViewService.remove(target.id);
    } catch {
      reloadViews();
      notify.error("Couldn't delete the view.", { description: 'Please try again.' });
    }
  };

  const toggleShareView = async (key) => {
    const target = savedViews.find((v) => v.key === key);
    if (!target || !target.mine) return;
    const next = !target.shared;
    setSavedViews((prev) => prev.map((v) => (v.key === key ? { ...v, shared: next } : v)));
    try {
      await savedViewService.update(target.id, { shared: next });
      notify.success(next ? 'View shared with your department.' : 'View set to private.');
    } catch {
      reloadViews();
      notify.error("Couldn't update sharing.", { description: 'Please try again.' });
    }
  };

  const toggleSelectMode = () => {
    setSelectMode((m) => {
      if (m) setSelectedTickets([]);
      return !m;
    });
  };

  const toggleTicket = (id) => {
    setSelectedTickets((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id],
    );
  };

  const clearSelection = () => setSelectedTickets([]);

  const createGroup = async (label, shared) => {
    const created = await notify.promise(
      ticketGroupService.create({ label, shared, tickets: selectedTickets }),
      {
        loading: 'Creating group…',
        success: {
          title: 'Group created.',
          description: shared ? 'Shared with your department.' : 'Saved to your groups.',
        },
        error: { title: "Couldn't create the group.", description: 'Please try again.' },
      },
    );
    setGroups((prev) => [...prev, created]);
    setSelectMode(false);
    setSelectedTickets([]);
    setActiveView(created.key);
  };

  const addToGroup = async (groupId) => {
    const updated = await notify.promise(
      ticketGroupService.addTickets(groupId, selectedTickets),
      {
        loading: 'Adding to group…',
        success: { title: 'Tickets added to the group.' },
        error: { title: "Couldn't add the tickets.", description: 'Please try again.' },
      },
    );
    setGroups((prev) => prev.map((g) => (g.id === updated.id ? updated : g)));
    setSelectMode(false);
    setSelectedTickets([]);
  };

  const removeFromGroup = async () => {
    if (!activeGroup || !selectedTickets.length) return;
    try {
      const updated = await notify.promise(
        ticketGroupService.removeTickets(activeGroup.id, selectedTickets),
        {
          loading: 'Removing from group…',
          success: { title: 'Tickets removed from the group.' },
          error: { title: "Couldn't remove the tickets.", description: 'Please try again.' },
        },
      );
      setGroups((prev) => prev.map((g) => (g.id === updated.id ? updated : g)));
      setSelectMode(false);
      setSelectedTickets([]);
      refetchList();
    } catch {
      reloadGroups();
    }
  };

  const deleteGroup = async (key) => {
    const target = groups.find((g) => g.key === key);
    if (!target) return false;
    try {
      await ticketGroupService.remove(target.id);
    } catch {
      notify.error("Couldn't delete the group.", { description: 'Please try again.' });
      return false;
    }
    setGroups((prev) => prev.filter((g) => g.key !== key));
    if (activeView === key) setActiveView(DEFAULT_VIEW);
    notify.success('Group deleted.', { description: `"${target.label}" was removed.` });
    return true;
  };

  const toggleShareGroup = async (key) => {
    const target = groups.find((g) => g.key === key);
    if (!target || !target.mine) return;
    const next = !target.shared;
    setGroups((prev) => prev.map((g) => (g.key === key ? { ...g, shared: next } : g)));
    try {
      await ticketGroupService.update(target.id, { shared: next });
      notify.success(next ? 'Group shared with your department.' : 'Group set to private.');
    } catch {
      reloadGroups();
      notify.error("Couldn't update sharing.", { description: 'Please try again.' });
    }
  };

  const isAllView = activeView === 'all';
  const showTable = isAllView && !ticketId;

  return (
    <div className="flex-1 min-h-0 flex overflow-hidden">

      <div
        className="shrink-0 overflow-hidden transition-[width,opacity] duration-300 ease-[cubic-bezier(.22,1,.36,1)]
                   motion-reduce:transition-none"
        style={{
          width: viewsCollapsed ? 0 : VIEWS_W,
          opacity: viewsCollapsed ? 0 : 1,
        }}
      >
        <div style={{ width: VIEWS_W }} className="h-full">
          <ViewsPanel
            activeView={activeView}
            onSelectView={selectView}
            counts={mergedCounts}
            savedViews={savedViews}
            onDeleteView={deleteView}
            onToggleShare={toggleShareView}
            groups={groups}
            groupsLoading={groupsLoading}
            onDeleteGroup={deleteGroup}
            onToggleShareGroup={toggleShareGroup}
          />
        </div>
      </div>

      {showTable ? (

        <AllTicketsView
          onToggleViews={() => setViewsCollapsed((v) => !v)}
          viewsCollapsed={viewsCollapsed}
        />
      ) : (
        <>

          <div
            className="relative z-[5] shrink-0 overflow-x-clip transition-[width,opacity] duration-300 ease-[cubic-bezier(.22,1,.36,1)]
                       motion-reduce:transition-none"
            style={{
              width: listCollapsed ? 0 : LIST_W + SHADOW_PAD,
              paddingLeft: SHADOW_PAD,
              marginLeft: -SHADOW_PAD,
              opacity: listCollapsed ? 0 : 1,
            }}
          >
            <div style={{ width: LIST_W }} className="h-full">
              <TicketListPane
                activeView={activeView}
                viewLabel={(activeGroup || saved || view).label}
                tickets={tickets}
                loading={loading}
                selectedId={ticketId}
                onSelectTicket={selectTicket}
                onToggleViews={() => setViewsCollapsed((v) => !v)}
                viewsCollapsed={viewsCollapsed}
                onBackToTable={isAllView ? () => navigate('/tickets') : undefined}
                search={search}
                onSearch={setSearch}
                user={user}
                filters={effectiveFilters}
                onFiltersChange={setFilters}
                onSaveView={saveView}
                selectMode={selectMode}
                onToggleSelectMode={toggleSelectMode}
                selectedTickets={selectedTickets}
                onToggleTicket={toggleTicket}
                onClearSelection={clearSelection}
                groups={groups}
                groupsLoading={groupsLoading}
                onCreateGroup={createGroup}
                onAddToGroup={addToGroup}
                activeGroup={activeGroup}
                onRemoveFromGroup={removeFromGroup}
              />
            </div>
          </div>

          {listCollapsed ? (
            <ListRail onExpand={() => setListCollapsed(false)} />
          ) : (
            <PaneDivider collapsed={listCollapsed} onToggle={() => setListCollapsed((v) => !v)} />
          )}

          <div className="flex-1 min-w-0 flex flex-col overflow-hidden bg-canvas">
            {ticketId ? (
              <TicketDetailPage ticketId={ticketId} embedded onTicketChanged={refreshQueue} />
            ) : (
              <EmptyDetail viewLabel={(activeGroup || saved || view).label} loading={loading} count={tickets.length} search={search} />
            )}
          </div>
        </>
      )}
    </div>
  );
}

function EmptyDetail({ viewLabel, loading, count, search }) {
  const term = (search || '').trim();

  if (loading) {
    return <SkeletonTicketDetail />;
  }
  if (count) {
    return (
      <EmptyState
        title="No ticket selected"
        subtitle={`Pick a ticket from ${viewLabel} to see the full thread here. Use ↑ ↓ to move through the queue.`}
      />
    );
  }
  if (term) {
    return (
      <EmptyState
        title="No data found"
        subtitle={`Nothing matched “${term}”. Try a different keyword or clear the search.`}
      />
    );
  }
  return <EmptyState title="Nothing here yet" subtitle={`No tickets in ${viewLabel} right now.`} />;
}
