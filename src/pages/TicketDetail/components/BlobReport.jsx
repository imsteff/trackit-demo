import { parseItDetails, formatBlobTitle } from '../../../utils/htmlUtils';
import { Hero, MetaGrid, Reporter, Section } from './detailCardKit';

const HIDE_IN_GRID = new Set(['Reported By']);

export function parseBlob(details) {
  return details ? parseItDetails(details) : null;
}

export default function BlobReport({ ticket, parsed, edited }) {
  const f = parsed?.fields || {};
  const title = parsed?.title ? formatBlobTitle(parsed.title) : 'Technical Issue';
  const reporter = f['Reported By'] || ticket.reported_by;

  const gridItems = Object.entries(f)
    .filter(([label, value]) => value && !HIDE_IN_GRID.has(label))
    .map(([label, value]) => ({ label, value }));

  return (
    <>
      <Hero title={title} reporter={reporter ? <Reporter name={reporter} /> : null} />
      <MetaGrid items={gridItems} />
      <Section
        icon="ti-message-2"
        title={edited ? 'Reported Details' : 'Description'}
        html={edited || parsed?.descriptionHtml}
      />
    </>
  );
}
