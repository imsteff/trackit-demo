import dayjs from 'dayjs';
import { decodeHtmlEntities } from '../../../utils/htmlUtils';
import BlobReport, { parseBlob } from './BlobReport';
import {
  CardShell, Hero, PriorityTag, MetaChip, Reporter, Section, EmailPaper, EmptyState,
} from './detailCardKit';

const DEPT = {
  1: { label: 'IT Projects Helpdesk', icon: 'ti-ticket' },
  2: { label: 'Business Intelligence Helpdesk', icon: 'ti-ticket' },
};

export default function HelpdeskCard({ ticket, isAdmin, onEdit }) {
  const meta = DEPT[ticket.dept_status] || DEPT[1];
  const hd = ticket.helpdesk;
  const hasBody = hd && (hd.description || hd.expected_behavior || hd.steps_to_replicate);
  const priority = (hd?.priority || 'P3').replace(/[\[\]]/g, '');

  const shell = (children, badge) => (
    <CardShell icon={meta.icon} label={meta.label} badge={badge} isAdmin={isAdmin} onEdit={onEdit}>
      {children}
    </CardShell>
  );

  if (!hasBody) {
    const edited = ticket.edited_description;
    const parsed = parseBlob(ticket.details);
    if (edited || parsed) {
      return shell(
        <BlobReport ticket={ticket} parsed={parsed} edited={edited} />,
        <PriorityTag priority={priority} />,
      );
    }
    if (ticket.details) {
      return shell(<EmailPaper html={decodeHtmlEntities(ticket.details)} />);
    }
  }

  if (!hd) {
    return shell(<EmptyState>No helpdesk record found for this ticket.</EmptyState>);
  }

  const incident = hd.incident_date ? dayjs(hd.incident_date).format('MMM D, YYYY · hh:mm A') : null;

  return shell(
    <>
      <Hero
        title={hd.subject}
        chips={[
          <MetaChip key="app" icon="ti-apps">{hd.application}</MetaChip>,
          <MetaChip key="date" icon="ti-calendar-event">{incident}</MetaChip>,
        ]}
        reporter={<Reporter name={hd.created_by} />}
      />
      <Section icon="ti-message-2" title="Issue Description" html={hd.description} />
      <Section icon="ti-target-arrow" title="Expected Behavior" html={hd.expected_behavior} />
      <Section icon="ti-list-numbers" title="Steps to Replicate" html={hd.steps_to_replicate} />
    </>,
    <PriorityTag priority={priority} />,
  );
}
