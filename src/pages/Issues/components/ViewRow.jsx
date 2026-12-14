import { SortableItem, SortableHandle } from '../../../components/ui/sortable';
import { Tooltip, TooltipTrigger, TooltipContent } from '../../../components/ui/tooltip';
import { cn } from '@/lib/utils';

// A sortable row in the Ticket Views panel. The grip handle sits in the left
// gutter and appears on hover; only the grip starts a drag, so clicking the
// row still selects the view. `tooltip` (e.g. "Shared by X") shows on hover.
//
// Children: the ViewItem first, then any absolutely positioned row actions.
export default function ViewRow({ id, label, tooltip, className, children }) {
  const row = (
    <SortableItem
      id={id}
      className={cn('group/row flex items-center [&>button:first-child]:flex-1', className)}
      draggingClassName="[&>button:first-child]:shadow-[0_8px_20px_rgba(15,23,42,0.22)]"
    >
      {children}
      <SortableHandle
        aria-label={`Reorder ${label}`}
        className="absolute left-[-8px] top-0 h-full w-[13px] flex items-center justify-center rounded-[4px]
                   text-faint hover:text-ink transition-opacity duration-150
                   opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100
                   data-[dragging]:opacity-100 data-[dragging]:text-ink"
      />
    </SortableItem>
  );

  if (!tooltip) return row;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{row}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={8}>{tooltip}</TooltipContent>
    </Tooltip>
  );
}
