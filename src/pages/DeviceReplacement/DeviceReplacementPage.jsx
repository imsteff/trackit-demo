import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import ticketService from '../../services/ticketService';
import notify from '../../lib/notify';
import Topbar from '../../components/layout/Topbar';
import ScrollArea from '../../components/common/ScrollArea';
import MultiFilterSelect from '../../components/common/MultiFilterSelect';
import FilterSelect from '../../components/common/FilterSelect';
import Pagination from '../../components/common/Pagination';
import { DatePicker } from '../../components/common/DateTimeField';
import BarChartCard from '../../components/charts/BarChartCard';
import { SkeletonTableRows } from '../../components/common/Skeletons';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { downloadCsv } from '../../utils/exportCsv';
import { downloadExcel } from '../../utils/exportExcel';

const INITIAL = { deviceIds: [], outletCodes: [], startDate: '', endDate: '' };

const PAGE_SIZES = [10, 20, 50, 100].map((n) => ({ value: String(n), label: String(n) }));

const COLUMNS = [
  { key: 'ticket', label: 'Ticket', type: 'text' },
  { key: 'outletName', label: 'Outlet', type: 'text' },
  { key: 'device', label: 'Device', type: 'text' },
  { key: 'qty', label: 'Qty', type: 'num', align: 'right' },
  { key: 'resolvedBy', label: 'Resolved By', type: 'text' },
  { key: 'resolvedDate', label: 'Date Resolved', type: 'date' },
];

const EXPORT_COLUMNS = [
  { label: 'Ticket', value: (r) => r.ticket },
  { label: 'Outlet', value: (r) => r.outletName || '' },
  { label: 'Device', value: (r) => r.device },
  { label: 'Qty', value: (r) => r.qty },
  { label: 'Resolved By', value: (r) => r.resolvedBy || '' },
  { label: 'Date Resolved', value: (r) => (r.resolvedDate ? dayjs(r.resolvedDate).format('YYYY-MM-DD HH:mm') : '') },
];

const PRESETS = [
  { key: '7d', label: '7 Days', range: () => [dayjs().subtract(6, 'day'), dayjs()] },
  { key: '30d', label: '30 Days', range: () => [dayjs().subtract(29, 'day'), dayjs()] },
  { key: 'month', label: 'This Month', range: () => [dayjs().startOf('month'), dayjs()] },
  { key: 'year', label: 'This Year', range: () => [dayjs().startOf('year'), dayjs()] },
];

const thCls = 'text-left font-semibold text-subtle text-[11px] uppercase tracking-wide px-3 py-[10px] whitespace-nowrap sticky top-0 z-10 bg-canvas border-b border-line';
const tdCls = 'px-3 py-[10px] text-[13px] text-ink-soft whitespace-nowrap';

const dateOr = (d) => (d ? dayjs(d).format('MMM D, YYYY hh:mm A') : '—');
const today = dayjs().format('YYYY-MM-DD');

export default function DeviceReplacementPage() {
  const [filters, setFilters] = useState(INITIAL);
  const [devices, setDevices] = useState([]);
  const [data, setData] = useState({ items: [], chart: [], outlets: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState({ key: 'resolvedDate', dir: 'desc' });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  useEffect(() => {
    ticketService.getDevices().then(setDevices).catch(console.error);
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setPage(1);
    ticketService
      .getDeviceReplacements({
        deviceId: filters.deviceIds.join(','),
        outletCode: filters.outletCodes.join(','),
        startDate: filters.startDate,
        endDate: filters.endDate,
      })
      .then((res) => { if (alive) setData(res); })
      .catch(console.error)
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [filters]);

  const sortedItems = useMemo(() => {
    const col = COLUMNS.find((c) => c.key === sort.key);
    const items = [...data.items];
    items.sort((a, b) => {
      let av = a[sort.key];
      let bv = b[sort.key];
      if (col?.type === 'num') { av = Number(av) || 0; bv = Number(bv) || 0; }
      else if (col?.type === 'date') { av = av ? dayjs(av).valueOf() : 0; bv = bv ? dayjs(bv).valueOf() : 0; }
      else { av = String(av || '').toLowerCase(); bv = String(bv || '').toLowerCase(); }
      if (av < bv) return sort.dir === 'asc' ? -1 : 1;
      if (av > bv) return sort.dir === 'asc' ? 1 : -1;
      return 0;
    });
    return items;
  }, [data.items, sort]);

  const recordCount = sortedItems.length;
  const totalPages = Math.max(1, Math.ceil(recordCount / limit));
  const safePage = Math.min(page, totalPages);
  const pageItems = sortedItems.slice((safePage - 1) * limit, safePage * limit);
  const from = recordCount === 0 ? 0 : (safePage - 1) * limit + 1;
  const to = Math.min(safePage * limit, recordCount);

  const toggleSort = (key) => {
    const col = COLUMNS.find((c) => c.key === key);
    setPage(1);
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: col?.type === 'text' ? 'asc' : 'desc' },
    );
  };
  const changeLimit = (n) => { setLimit(Number(n)); setPage(1); };

  const chart = useMemo(() => {
    const byDevice = new Map();
    for (const it of data.items) byDevice.set(it.device, (byDevice.get(it.device) || 0) + it.qty);
    return [...byDevice.entries()]
      .map(([device, qty]) => ({ device, qty }))
      .sort((a, b) => b.qty - a.qty);
  }, [data.items]);

  const deviceOptions = useMemo(
    () => devices.map((d) => ({ value: String(d.id), label: d.name })),
    [devices],
  );

  const handleDeviceChange = (row, newValue) => {
    const devId = Number(newValue);
    if (!devId || devId === row.deviceId) return;
    const newName = deviceOptions.find((o) => o.value === newValue)?.label || row.device;
    setData((d) => ({
      ...d,
      items: d.items.map((it) => (it.id === row.id ? { ...it, deviceId: devId, device: newName } : it)),
    }));
    notify
      .promise(ticketService.updateReplacementDevice(row.id, devId), {
        loading: 'Updating device…',
        success: { title: 'Device updated.', description: `${row.ticket} set to “${newName}”.` },
        error: (err) => ({ title: "Couldn't update device.", description: err?.response?.data?.message || 'Please try again.' }),
      })
      .catch(() => {
        setData((d) => ({
          ...d,
          items: d.items.map((it) => (it.id === row.id ? { ...it, deviceId: row.deviceId, device: row.device } : it)),
        }));
      });
  };
  const outletOptions = useMemo(
    () => data.outlets.map((o) => ({ value: o.code, label: o.name })),
    [data.outlets],
  );

  const set = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));
  const applyPreset = (preset) => {
    const [start, end] = preset.range();
    setFilters((prev) => ({ ...prev, startDate: start.format('YYYY-MM-DD'), endDate: end.format('YYYY-MM-DD') }));
  };
  const hasFilters = filters.deviceIds.length || filters.outletCodes.length || filters.startDate || filters.endDate;

  const removeDevice = (v) => set('deviceIds', filters.deviceIds.filter((id) => id !== v));
  const removeOutlet = (v) => set('outletCodes', filters.outletCodes.filter((c) => c !== v));
  const clearDates = () => setFilters((prev) => ({ ...prev, startDate: '', endDate: '' }));
  const dateChipLabel =
    filters.startDate && filters.endDate ? `${filters.startDate} → ${filters.endDate}`
    : filters.startDate ? `From ${filters.startDate}`
    : filters.endDate ? `Until ${filters.endDate}` : '';

  const handleExport = (format) => {
    if (!sortedItems.length) return;
    const stamp = dayjs().format('YYYY-MM-DD');
    if (format === 'excel') downloadExcel(`device-replacements-${stamp}.xls`, EXPORT_COLUMNS, sortedItems);
    else downloadCsv(`device-replacements-${stamp}.csv`, EXPORT_COLUMNS, sortedItems);
  };

  return (
    <>
      <Topbar
        actions={
          <div className="flex items-center gap-[14px]">
            <div className="text-[12px] text-faint">
              <span className="font-bold text-ink text-[15px]">{data.total}</span> device{data.total === 1 ? '' : 's'} replaced
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger
                disabled={!sortedItems.length}
                className="bg-brand text-white rounded-[7px] px-4 py-[7px] text-[13px] font-medium flex items-center gap-[6px] hover:bg-brand-hover disabled:opacity-50 whitespace-nowrap outline-none"
              >
                <i className="ti ti-download text-[14px]" />
                Export
                <i className="ti ti-chevron-down text-[11px]" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => handleExport('csv')}>
                  <i className="ti ti-file-type-csv text-[13px] text-subtle" />
                  Export CSV
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => handleExport('excel')}>
                  <i className="ti ti-file-type-xls text-[13px] text-subtle" />
                  Export Excel
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        }
      />
      <ScrollArea className="flex-1 p-[20px_24px]">
        <div className="bg-surface border border-line rounded-[10px] p-4 mb-[14px] flex flex-wrap items-center gap-x-[14px] gap-y-[10px]">
          <MultiFilterSelect className="w-[180px]" placeholder="All Devices" value={filters.deviceIds} onChange={(v) => set('deviceIds', v)} options={deviceOptions} />
          <MultiFilterSelect className="w-[200px]" placeholder="All Outlets" value={filters.outletCodes} onChange={(v) => set('outletCodes', v)} options={outletOptions} />

          <div className="h-[22px] w-px bg-line hidden md:block" />

          <div className="flex items-center gap-[8px]">
            <span className="text-[10px] font-bold uppercase tracking-[0.5px] text-faint">Resolved</span>
            <DatePicker className="w-[150px]" value={filters.startDate} onChange={(v) => set('startDate', v)} max={filters.endDate || today} />
            <span className="text-faint text-[13px]">–</span>
            <DatePicker className="w-[150px]" value={filters.endDate} onChange={(v) => set('endDate', v)} max={today} />
          </div>

          <div className="flex items-center gap-[6px]">
            {PRESETS.map((p) => (
              <button
                key={p.key}
                onClick={() => applyPreset(p)}
                className="px-[10px] py-[5px] rounded-[7px] text-[12px] font-medium bg-canvas border border-line text-ink-soft hover:border-brand hover:text-brand transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>

          {hasFilters && (
            <button
              onClick={() => setFilters(INITIAL)}
              className="ml-auto px-[10px] py-[5px] rounded-[7px] text-[12px] font-medium text-subtle hover:text-danger-ink transition-colors flex items-center gap-[5px]"
            >
              <i className="ti ti-refresh-dot text-[13px]" />
              Reset
            </button>
          )}
        </div>

        {hasFilters && (
          <div className="flex flex-wrap items-center gap-[6px] mb-[14px]">
            <span className="text-[10px] font-bold uppercase tracking-[0.5px] text-faint mr-[2px]">Filters</span>
            {filters.deviceIds.map((id) => (
              <Chip key={`d-${id}`} onRemove={() => removeDevice(id)}>
                {deviceOptions.find((o) => o.value === id)?.label || id}
              </Chip>
            ))}
            {filters.outletCodes.map((code) => (
              <Chip key={`o-${code}`} onRemove={() => removeOutlet(code)}>
                {outletOptions.find((o) => o.value === code)?.label || code}
              </Chip>
            ))}
            {dateChipLabel && <Chip onRemove={clearDates}><i className="ti ti-calendar text-[12px]" />{dateChipLabel}</Chip>}
            <button
              onClick={() => setFilters(INITIAL)}
              className="text-[11px] font-medium text-subtle hover:text-danger-ink transition-colors ml-[2px]"
            >
              Clear all
            </button>
          </div>
        )}

        <div className="mb-[14px]">
          <BarChartCard
            title="Replacements by Device"
            subtitle="Total units replaced, ranked"
            data={chart}
            nameKey="device"
            dataKey="qty"
            maxItems={12}
            exportName="replacements-by-device"
            loading={loading}
          />
        </div>

        <div className="bg-surface border border-line rounded-[10px] overflow-hidden">
          <div className="px-[14px] py-[9px] text-[10px] font-bold uppercase tracking-[0.7px] text-white bg-brand flex items-center justify-between">
            <span>Replacement Records</span>
            {data.total > 0 && <span className="text-white/70 font-semibold tracking-[0.4px]">{data.total} units</span>}
          </div>
          <div className="overflow-auto max-h-[600px] scrollbar-app">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-canvas">
                  {COLUMNS.map((c) => {
                    const activeSort = sort.key === c.key;
                    return (
                      <th key={c.key} className={`${thCls} ${c.align === 'right' ? 'text-right' : ''}`}>
                        <button
                          type="button"
                          onClick={() => toggleSort(c.key)}
                          className={`inline-flex items-center gap-[4px] group ${c.align === 'right' ? 'flex-row-reverse' : ''} hover:text-brand transition-colors ${activeSort ? 'text-brand' : ''}`}
                        >
                          {c.label}
                          <i className={`ti text-[13px] ${activeSort ? (sort.dir === 'asc' ? 'ti-sort-ascending' : 'ti-sort-descending') : 'ti-arrows-sort opacity-0 group-hover:opacity-60'}`} />
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <SkeletonTableRows rows={10} cols={COLUMNS.length} />
                ) : pageItems.length === 0 ? (
                  <tr><td colSpan={COLUMNS.length} className="text-center py-10 text-faint text-[13px]">No replacement records found</td></tr>
                ) : (
                  pageItems.map((r, i) => (
                    <tr key={`${r.ticket}-${r.device}-${i}`} className="border-b border-line-soft hover:bg-canvas">
                      <td className={tdCls}>
                        <Link to={`/tickets/${r.ticket}`} className="text-brand font-medium hover:underline">{r.ticket}</Link>
                      </td>
                      <td className={tdCls}>{r.outletName || '—'}</td>
                      <td className={`${tdCls} py-[6px]`}>
                        <FilterSelect
                          className="w-[190px] py-[6px]"
                          value={String(r.deviceId ?? '')}
                          onChange={(v) => handleDeviceChange(r, v)}
                          options={deviceOptions}
                        />
                      </td>
                      <td className={`${tdCls} text-right font-semibold text-ink`}>{r.qty}</td>
                      <td className={tdCls}>{r.resolvedBy || '—'}</td>
                      <td className={tdCls}>{dateOr(r.resolvedDate)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {!loading && recordCount > 0 && (
            <div className="px-3 py-2 border-t border-line flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <span className="text-[12px] text-faint whitespace-nowrap">Showing {from}–{to} of {recordCount} record{recordCount === 1 ? '' : 's'}</span>
                <div className="flex items-center gap-[6px]">
                  <span className="text-[11px] text-faint">Rows</span>
                  <FilterSelect className="w-[76px]" value={String(limit)} onChange={changeLimit} options={PAGE_SIZES} />
                </div>
              </div>
              <Pagination page={safePage} total={recordCount} limit={limit} onChange={setPage} />
            </div>
          )}
        </div>
      </ScrollArea>
    </>
  );
}

function Chip({ children, onRemove }) {
  return (
    <span className="inline-flex items-center gap-[5px] pl-[9px] pr-[5px] py-[3px] rounded-full bg-brand-tint border border-brand/30 text-[12px] font-medium text-brand">
      {children}
      <button
        type="button"
        onClick={onRemove}
        className="w-[15px] h-[15px] rounded-full flex items-center justify-center hover:bg-brand/20 transition-colors"
      >
        <i className="ti ti-x text-[11px]" />
      </button>
    </span>
  );
}
