import { DayPicker, getDefaultClassNames } from 'react-day-picker';
import { cn } from '@/lib/utils';

function Chevron({ orientation, className, ...props }) {
  const icon = orientation === 'left' ? 'ti-chevron-left' : 'ti-chevron-right';
  return <i className={cn('ti', icon, 'text-[15px]', className)} {...props} />;
}

export default function Calendar({ className, classNames, showOutsideDays = true, ...props }) {
  const d = getDefaultClassNames();
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn('p-[6px]', className)}
      classNames={{
        months: cn(d.months, 'relative'),
        month: cn(d.month, 'space-y-[8px]'),
        month_caption: cn(d.month_caption, 'flex items-center justify-center h-[30px] px-[36px]'),
        caption_label: cn(d.caption_label, 'text-[13px] font-semibold text-ink'),
        nav: cn(d.nav, 'absolute inset-x-0 top-0 flex items-center justify-between px-[2px]'),
        button_previous: cn(
          d.button_previous,
          'w-[28px] h-[28px] rounded-[7px] flex items-center justify-center text-subtle hover:bg-canvas hover:text-ink transition-colors'
        ),
        button_next: cn(
          d.button_next,
          'w-[28px] h-[28px] rounded-[7px] flex items-center justify-center text-subtle hover:bg-canvas hover:text-ink transition-colors'
        ),
        month_grid: cn(d.month_grid, 'w-full border-collapse'),
        weekdays: cn(d.weekdays, 'flex'),
        weekday: cn(d.weekday, 'w-[34px] text-[11px] font-medium text-faint'),
        week: cn(d.week, 'flex w-full mt-[2px]'),
        day: cn(d.day, 'w-[34px] h-[34px] p-0 text-center'),
        day_button: cn(
          d.day_button,
          'w-[32px] h-[32px] rounded-[7px] text-[12.5px] font-medium text-ink',
          'hover:bg-brand-tint hover:text-brand transition-colors outline-none',
          'aria-selected:bg-brand aria-selected:text-white aria-selected:hover:bg-brand-hover aria-selected:hover:text-white'
        ),
        today: cn(d.today, 'font-bold text-brand'),
        outside: cn(d.outside, 'text-faint opacity-50'),
        disabled: cn(d.disabled, 'opacity-40 pointer-events-none'),
        hidden: cn(d.hidden, 'invisible'),
        ...classNames,
      }}
      components={{ Chevron }}
      {...props}
    />
  );
}
