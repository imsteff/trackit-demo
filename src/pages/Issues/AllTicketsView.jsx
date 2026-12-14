import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTickets } from '../../hooks/useTickets';
import { useAuth } from '../../context/AuthContext';
import StatCards from '../../components/tickets/StatCards';
import FilterBar from '../../components/tickets/FilterBar';
import TicketTable from '../../components/tickets/TicketTable';
import ScrollArea from '../../components/common/ScrollArea';
import { MenuBarsIcon } from './components/icons';

// for the IT Support SDA and On-site chips: both are In Progress, split by resolution type
const CHIP_TYPE = { sda: '0', onsite: '1' };

export default function AllTicketsView({ onToggleViews, viewsCollapsed }) {
  const { user } = useAuth();
  const isIT = user?.dept_status === 0;

  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState('');
  const [sortDir, setSortDir] = useState('desc');

  useEffect(() => {
    const q = searchParams.get('q') || '';
    setSearch(q);
    setPage(1);
  }, [searchParams]);

  const params = statusFilter === 'p1'
    ? { search, priority: 'P1', page, limit, sortBy, sortDir }
    : CHIP_TYPE[statusFilter] !== undefined
    ? { search, status: '3', type: CHIP_TYPE[statusFilter], page, limit, sortBy, sortDir }
    : { search, status: statusFilter, page, limit, sortBy, sortDir };
  const { tickets, total, loading, refetch } = useTickets(params);

  const handleSearch      = (val) => { setSearch(val); setPage(1); };
  const handleStatus      = (val) => { setStatusFilter(val); setPage(1); };
  const handleSort        = (col, dir) => { setSortBy(col); setSortDir(dir); setPage(1); };
  const handleLimitChange = (n) => { setLimit(n); setPage(1); };

  return (
    <div className="flex-1 min-w-0 flex flex-col overflow-hidden bg-canvas">
      <header className="flex items-center gap-[10px] px-[16px] h-[46px] shrink-0 bg-surface border-b border-line">
        <button
          type="button"
          onClick={onToggleViews}
          aria-label={viewsCollapsed ? 'Show ticket views' : 'Hide ticket views'}
          aria-expanded={!viewsCollapsed}
          className="inline-flex items-center justify-center w-[28px] h-[28px] rounded-[7px] shrink-0
                     text-subtle outline-none transition-colors duration-150
                     hover:bg-canvas hover:text-ink focus-visible:ring-2 focus-visible:ring-brand"
        >
          <MenuBarsIcon className="w-[17px] h-[17px]" />
        </button>
        <span className="text-[13.5px] font-bold text-ink tracking-[-0.2px]">All Tickets</span>
        <span className="text-[11px] text-faint tabular-nums">{total ? total.toLocaleString() : ''}</span>
      </header>

      <ScrollArea className="flex-1 p-[20px_24px]">
        <StatCards />
        <FilterBar
          search={search}
          onSearch={handleSearch}
          statusFilter={statusFilter}
          onStatusFilter={handleStatus}
          showPriority={!isIT}
        />
        <TicketTable
          tickets={tickets}
          total={total}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={handleLimitChange}
          loading={loading}
          onUpdated={refetch}
          isIT={isIT}
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={handleSort}
        />
      </ScrollArea>
    </div>
  );
}
