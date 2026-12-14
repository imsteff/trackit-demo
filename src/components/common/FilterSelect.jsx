import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

const ALL = '__all__';
const enc = (v) => (v === '' || v == null ? ALL : String(v));

export default function FilterSelect({ value, onChange, options = [], className }) {
  return (
    <Select value={enc(value)} onValueChange={(v) => onChange(v === ALL ? '' : v)}>
      <SelectTrigger className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={enc(o.value)} value={enc(o.value)}>{o.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
