import { useState } from 'react';
import dayjs from 'dayjs';
import { useAuth } from '../../hooks/useAuth';
import { useReports } from '../../hooks/useReports';
import { useReportSummary } from '../../hooks/useReportSummary';
import reportService from '../../services/reportService';
import Topbar from '../../components/layout/Topbar';
import ScrollArea from '../../components/common/ScrollArea';
import ReportHeaderSummary from '../../components/reports/ReportHeaderSummary';
import ReportFilters from '../../components/reports/ReportFilters';
import ReportKpis from '../../components/reports/ReportKpis';
import ReportCharts from '../../components/reports/ReportCharts';
import ReportTable from '../../components/reports/ReportTable';
import { ticketSubject } from '../../utils/htmlUtils';
import { statusLabel } from '../../components/common/StatusPill';
import { formatDateTime } from '../../utils/formatDate';
import { resolutionTime } from '../../utils/formatDuration';
import { downloadCsv } from '../../utils/exportCsv';
import { downloadExcel } from '../../utils/exportExcel';
import { notify } from '../../lib/notify';

const EXPORT_COLUMNS = [
  { label: 'Ticket', value: (t) => t.ticket_no },
  { label: 'Outlet', value: (t) => t.outlet_name },
  { label: 'Subject', value: (t) => ticketSubject(t) },
  { label: 'Priority', value: (t) => (t.helpdesk?.priority || '').replace(/[\[\]]/g, '') },
  { label: 'Status', value: (t) => statusLabel(t.ticket_status) },
  { label: 'Date Reported', value: (t) => (t.created_at ? formatDateTime(t.created_at) : '') },
  { label: 'Last Update', value: (t) => (t.modified_at ? formatDateTime(t.modified_at) : '') },
  { label: 'Closed By', value: (t) => t.modified_by },
  { label: 'Resolved By', value: (t) => t.resolved_by },
  { label: 'Date Resolved', value: (t) => (t.resolved_date ? formatDateTime(t.resolved_date) : '') },
  { label: 'Resolution Time', value: (t) => resolutionTime(t.created_at, t.resolved_date || t.modified_at) },
  { label: 'Root Cause', value: (t) => (t.ticket_status === 6 ? t.root_cause || '' : '') },
  { label: 'Resolution', value: (t) => (t.ticket_status === 6 ? t.resolution || t.remarks || '' : '') },
  { label: 'Remarks', value: (t) => ([4, 5].includes(t.ticket_status) ? t.remarks || '' : '') },
];

const INITIAL_FILTERS = {
  search: '', ticket_status: [], ticket_category: '', ticket_resolution: '',
  technician: '', date_type: '', startdate: '', enddate: '',
};

const toQuery = (filters) => ({ ...filters, ticket_status: filters.ticket_status.join(',') });

const exportName = (ext) => `TrackIT Reports ${dayjs().format('YYYY-MM-DD HHmm')}.${ext}`;

export default function ReportsPage() {
  const { user } = useAuth();
  const isIT = user?.dept_status === 0;
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [bucket, setBucket] = useState('day');
  const [exporting, setExporting] = useState(false);
  const [limit, setLimit] = useState(20);

  const query = toQuery(filters);
  const { tickets, total, loading } = useReports({ ...query, page, limit });
  const { summary, loading: summaryLoading } = useReportSummary({ ...query, bucket });

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleApplyRange = (partial) => {
    setFilters((prev) => ({ ...prev, ...partial }));
    setPage(1);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };

  const handleLimitChange = (n) => {
    setLimit(n);
    setPage(1);
  };

  const handleExport = async (format = 'csv') => {
    try {
      setExporting(true);
      const { rows, total, cap, truncated } = await reportService.exportReports(toQuery(filters));
      const dropped = isIT ? ['Subject', 'Priority'] : ['Outlet'];
      const columns = EXPORT_COLUMNS.filter((c) => !dropped.includes(c.label));
      if (format === 'excel') downloadExcel(exportName('xls'), columns, rows);
      else downloadCsv(exportName('csv'), columns, rows);
      if (truncated) {
        notify.error('Export limited', {
          description: `Exported the ${cap.toLocaleString()} most recent of ${total.toLocaleString()} rows. Narrow the date range to export the rest.`,
        });
      }
    } catch (err) {
      console.error(err);
      notify.error('Export failed', { description: 'Could not build the report file.' });
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <Topbar actions={<ReportHeaderSummary total={total} loading={loading} filters={filters} />} />
      <ScrollArea className="flex-1 p-[20px_24px]">
        <ReportFilters
          filters={filters}
          onChange={handleFilterChange}
          onApplyRange={handleApplyRange}
          onReset={handleReset}
          onExport={handleExport}
          exporting={exporting}
          isIT={isIT}
        />
        <ReportKpis kpis={summary?.kpis} loading={summaryLoading} showSla={!isIT} />
        <ReportCharts summary={summary} bucket={bucket} onBucketChange={setBucket} loading={summaryLoading} />
        <ReportTable
          tickets={tickets}
          total={total}
          page={page}
          limit={limit}
          loading={loading}
          onPageChange={setPage}
          onLimitChange={handleLimitChange}
          showOutlet={isIT}
          showSubject={!isIT}
          showPriority={!isIT}
        />
      </ScrollArea>
    </>
  );
}
