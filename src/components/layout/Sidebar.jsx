import { useLayoutEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { usePersistentState } from '../../hooks/usePersistentState';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '../ui/tooltip';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel } from '../ui/dropdown-menu';
import { PERSONAS, getPersonaId, setPersona } from '../../mockData/demoAuth';

const NAV_MAIN = [
  { to: '/tickets', icon: 'ti-ticket', label: 'Ticketing' },
  { to: '/merged', icon: 'ti-git-merge', label: 'Merged Tickets' },
  { to: '/reports', icon: 'ti-chart-bar', label: 'Reports' },
];

const NAV_ADMIN = [
  { to: '/device-replacement', icon: 'ti-device-laptop', label: 'Device Replacement' },
  { to: '/cms', icon: 'ti-adjustments', label: 'CMS' },
];

const RAIL_W = 60;
const PANEL_W = 216;

const ITEM_BASE =
  'group relative flex items-center w-full h-[42px] rounded-[10px] overflow-hidden outline-none text-left ' +
  'transition-[background-color,color] duration-200 ease-out ' +
  'focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-nav-surface';

const ITEM_IDLE = 'text-nav-icon hover:text-nav-icon-on hover:bg-white/[0.06] active:bg-white/[0.10]';

function RailTooltip({ label, expanded, children }) {
  if (expanded) return children;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={10}>{label}</TooltipContent>
    </Tooltip>
  );
}

function ItemBody({ icon, label, expanded, active = false }) {
  return (
    <>
      <span className="w-[42px] h-[42px] shrink-0 flex items-center justify-center">
        <i
          className={`ti ${icon} text-[22px] transition-transform duration-200 ease-out ` +
            (active ? 'scale-105' : 'group-hover:scale-110 group-active:scale-95')}
        />
      </span>
      <span
        aria-hidden={!expanded}
        className={
          'min-w-0 flex-1 truncate pr-[10px] text-[12.5px] transition-opacity duration-200 ease-out ' +
          (active ? 'font-semibold ' : 'font-medium ') +
          (expanded ? 'opacity-100 delay-100' : 'opacity-0')
        }
      >
        {label}
      </span>
    </>
  );
}

function RailItem({ to, icon, label, expanded, itemRef }) {
  const { pathname } = useLocation();
  const active = pathname.startsWith(to);
  return (
    <RailTooltip label={label} expanded={expanded}>
      <NavLink
        to={to}
        ref={itemRef}
        aria-label={label}
        className={ITEM_BASE + ' ' + (active ? 'text-brand' : ITEM_IDLE)}
      >
        <ItemBody icon={icon} label={label} expanded={expanded} active={active} />
      </NavLink>
    </RailTooltip>
  );
}

function ThemeToggle({ expanded }) {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === 'dark';
  const label = dark ? 'Light mode' : 'Dark mode';
  return (
    <RailTooltip label={label} expanded={expanded}>
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={label}
        className={ITEM_BASE + ' ' + ITEM_IDLE}
      >
        <ItemBody icon="ti-circle-half-2" label={label} expanded={expanded} />
      </button>
    </RailTooltip>
  );
}

function ExpandToggle({ expanded, onToggle }) {
  const label = expanded ? 'Collapse menu' : 'Expand menu';
  return (
    <RailTooltip label={label} expanded={expanded}>
      <button
        type="button"
        onClick={onToggle}
        aria-label={label}
        aria-expanded={expanded}
        className={ITEM_BASE + ' ' + ITEM_IDLE}
      >
        <ItemBody icon={expanded ? 'ti-chevron-left' : 'ti-chevron-right'} label={label} expanded={expanded} />
      </button>
    </RailTooltip>
  );
}

function PersonaSwitcher({ expanded }) {
  const current = getPersonaId();
  const label = `Demo view: ${PERSONAS[current].label}`;
  return (
    <DropdownMenu>
      <RailTooltip label={label} expanded={expanded}>
        <DropdownMenuTrigger asChild>
          <button type="button" aria-label={label} className={ITEM_BASE + ' ' + ITEM_IDLE}>
            <ItemBody icon="ti-replace-user" label={PERSONAS[current].label} expanded={expanded} />
          </button>
        </DropdownMenuTrigger>
      </RailTooltip>
      <DropdownMenuContent side="right" align="end" sideOffset={10} className="min-w-[230px]">
        <DropdownMenuLabel>Demo view</DropdownMenuLabel>
        {Object.values(PERSONAS).map((p) => {
          const active = p.id === current;
          return (
            <DropdownMenuItem key={p.id} onSelect={() => { if (!active) setPersona(p.id); }}>
              <i className={`ti ${active ? 'ti-circle-check text-brand' : 'ti-user'} text-[15px] mr-2`} />
              <span className="flex flex-col">
                <span className={active ? 'font-semibold' : ''}>{p.label}</span>
                <span className="text-[11px] text-subtle">{p.name}</span>
              </span>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function Sidebar() {
  const { isAdmin, isIT } = useAuth();
  const { pathname } = useLocation();
  const [expanded, setExpanded] = usePersistentState('trackit.navExpanded', false);
  const showAdmin = isIT && isAdmin;

  const items = [...NAV_MAIN, ...(showAdmin ? NAV_ADMIN : [])];

  const listRef = useRef(null);
  const refs = useRef({});
  const [rail, setRail] = useState({ y: 0, h: 0, show: false });

  useLayoutEffect(() => {
    const active = items.find((i) => pathname.startsWith(i.to));
    const el = active && refs.current[active.to];
    const list = listRef.current;
    if (!el || !list) {
      setRail((r) => ({ ...r, show: false }));
      return;
    }
    const y = el.offsetTop;
    const h = el.offsetHeight;
    setRail({ y, h, show: true });
  }, [pathname, showAdmin]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <TooltipProvider delayDuration={150} skipDelayDuration={400}>
      <aside
        aria-label="Main navigation"
        className="relative shrink-0 bg-nav-surface flex flex-col pt-[28px] pb-3 gap-[6px]
                   transition-[width] duration-300 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none"
        style={{ width: expanded ? PANEL_W : RAIL_W }}
      >
        <div ref={listRef} className="relative flex flex-col gap-[6px] w-full px-[9px]">

          <span
            aria-hidden
            className="absolute left-0 w-[3px] rounded-r-full bg-brand
                       transition-[transform,opacity] duration-300 ease-[cubic-bezier(.22,1,.36,1)]
                       motion-reduce:transition-none"
            style={{
              height: rail.h ? `${rail.h}px` : 0,
              transform: `translateY(${rail.y}px) scaleY(${rail.show ? 0.55 : 0})`,
              transformOrigin: 'center',
              opacity: rail.show ? 1 : 0,
            }}
          />

          {NAV_MAIN.map((item) => (
            <RailItem
              key={item.to}
              {...item}
              expanded={expanded}
              itemRef={(el) => { refs.current[item.to] = el; }}
            />
          ))}

          {showAdmin && NAV_ADMIN.map((item) => (
            <RailItem
              key={item.to}
              {...item}
              expanded={expanded}
              itemRef={(el) => { refs.current[item.to] = el; }}
            />
          ))}
        </div>

        <div className="mt-auto flex flex-col gap-[6px] w-full px-[9px]">
          {isAdmin && !isIT && (
            <RailItem to="/settings" icon="ti-settings" label="Settings" expanded={expanded} itemRef={() => {}} />
          )}
          <PersonaSwitcher expanded={expanded} />
          <ThemeToggle expanded={expanded} />
          <div aria-hidden className="h-px bg-nav-line mx-[6px] my-[2px]" />
          <ExpandToggle expanded={expanded} onToggle={() => setExpanded((v) => !v)} />
        </div>
      </aside>
    </TooltipProvider>
  );
}
