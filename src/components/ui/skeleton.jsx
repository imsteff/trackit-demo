import { cn } from '@/lib/utils';

export function Skeleton({ className, ...props }) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-[6px] bg-line-soft', className)} {...props} />;
}

export default Skeleton;
