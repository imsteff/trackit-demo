import { toast } from 'sonner';
import ToastCard from '../components/common/toast/ToastCard';

const DURATION = { error: 6000, sync: 3000, default: 4000 };

const show = (variant, title, opts = {}) => {
  const { duration, ...rest } = opts;
  return toast.custom(
    (id) => <ToastCard id={id} variant={variant} title={title} {...rest} />,
    { duration: duration ?? DURATION[variant] ?? DURATION.default },
  );
};

const asObj = (v) => (typeof v === 'string' ? { title: v } : (v || {}));
const stripHead = ({ title, variant, ...rest }) => rest;

export const notify = {
  success: (title, opts) => show('success', title, opts),
  error:   (title, opts) => show('error', title, opts),
  info:    (title, opts) => show('info', title, opts),
  merge:   (title, opts) => show('merge', title, opts),
  upload:  (title, opts) => show('upload', title, opts),
  loading: (title, opts) => show('sync', title, { duration: Infinity, ...opts }),
  update:  (id, variant, title, opts = {}) =>
    toast.custom(
      (tid) => <ToastCard id={tid} variant={variant} title={title} {...opts} />,
      { id, duration: opts.duration ?? DURATION[variant] ?? DURATION.default },
    ),
  dismiss: (id) => toast.dismiss(id),

  promise: async (p, { loading = 'Working…', success = {}, error = {} } = {}) => {
    const l = asObj(loading);
    const id = notify.loading(l.title || 'Working…', stripHead(l));
    try {
      const res = await p;
      const s = asObj(typeof success === 'function' ? success(res) : success);
      notify.update(id, s.variant || 'success', s.title || 'Done.', stripHead(s));
      return res;
    } catch (err) {
      const e = asObj(typeof error === 'function' ? error(err) : error);
      notify.update(id, 'error', e.title || 'Something went wrong.', stripHead(e));
      throw err;
    }
  },
};

export default notify;
