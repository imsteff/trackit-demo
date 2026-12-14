import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '../../../components/ui/dropdown-menu';

// Options menu (3 dots) for a group the current user owns. Appears on row
// hover and stays visible while open.
export default function GroupMenu({ group, active, onToggleShare, onDelete }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Options for ${group.label}`}
          className={
            'absolute right-[6px] w-[20px] h-[20px] rounded-[5px] flex items-center justify-center outline-none ' +
            'opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100 ' +
            'transition-[opacity,color,background-color] duration-150 ' +
            (active
              ? 'text-white hover:bg-white/20 data-[state=open]:bg-white/20'
              : 'text-faint hover:bg-line hover:text-ink data-[state=open]:bg-line data-[state=open]:text-ink')
          }
        >
          <i className="ti ti-dots text-[13px]" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[190px]">
        <DropdownMenuItem onSelect={() => onToggleShare?.(group.key)}>
          <i className={`ti ${group.shared ? 'ti-lock' : 'ti-user-share'} text-[13px]`} />
          {group.shared ? 'Set to private' : 'Share with department'}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => onDelete?.(group)}
          className="text-[#dc2626] focus:text-[#dc2626] focus:bg-[#dc2626]/10"
        >
          <i className="ti ti-trash text-[13px]" />
          Delete group
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
