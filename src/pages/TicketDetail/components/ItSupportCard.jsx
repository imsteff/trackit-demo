import { decodeHtmlEntities } from '../../../utils/htmlUtils';
import BlobReport, { parseBlob } from './BlobReport';
import { CardShell, EmailPaper, EmptyState } from './detailCardKit';

export default function ItSupportCard({ ticket, isAdmin, onEdit }) {
  const edited = ticket.edited_description;
  const parsed = parseBlob(ticket.details);

  const shell = (children) => (
    <CardShell icon="ti-device-desktop" label="IT Support Helpdesk" isAdmin={isAdmin} onEdit={onEdit}>
      {children}
    </CardShell>
  );

  if (!edited && !parsed) {
    return ticket.details
      ? shell(<EmailPaper html={decodeHtmlEntities(ticket.details)} />)
      : shell(<EmptyState>No details available for this ticket.</EmptyState>);
  }

  return shell(<BlobReport ticket={ticket} parsed={parsed} edited={edited} />);
}
