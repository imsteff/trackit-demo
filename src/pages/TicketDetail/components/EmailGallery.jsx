import { useEffect, useState } from 'react';
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '../../../components/ui/sheet';
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '../../../components/ui/carousel';
import { Dialog, DialogContent, DialogTitle, DialogClose } from '../../../components/ui/dialog';
import emailService from '../../../services/emailService';
import AuthImage from './AuthImage';
import Tooltip from '../../../components/common/Tooltip';

export default function EmailGallery({ ticketId, reloadKey }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [viewGID, setViewGID] = useState(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    emailService.getGallery(ticketId)
      .then((list) => { if (alive) setItems(Array.isArray(list) ? list : []); })
      .catch(() => { if (alive) setItems([]); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [ticketId, reloadKey]);

  if (loading) {
    return <div className="h-[52px] rounded-[8px] bg-line-soft animate-pulse mt-1" />;
  }

  if (!items.length) {
    return <p className="text-[11px] text-faint pt-1">No images on this ticket yet.</p>;
  }

  const count = items.length;

  return (
    <>
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          className="group w-full flex items-center gap-[10px] rounded-[8px] border border-line bg-canvas
                     px-[12px] py-[10px] mt-1 text-left hover:border-brand transition-colors
                     outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <span className="w-9 h-9 rounded-[7px] bg-brand-tint text-brand flex items-center justify-center shrink-0">
            <i className="ti ti-photo text-[16px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12px] font-semibold text-ink">View images</span>
            <span className="block text-[11px] text-faint">{count} image{count > 1 ? 's' : ''} on this ticket</span>
          </span>
          <i className="ti ti-chevron-right text-[15px] text-faint group-hover:text-brand transition-colors" />
        </button>
      </SheetTrigger>

      <SheetContent side="bottom" className="h-[64vh] max-h-[600px] p-0 flex flex-col gap-0">
        <SheetHeader className="px-6 pt-6 pb-3">
          <SheetTitle>Email Gallery</SheetTitle>
          <SheetDescription>{count} image{count > 1 ? 's' : ''} sent or attached on this ticket.</SheetDescription>
        </SheetHeader>

        <Carousel opts={{ loop: count > 1 }} className="flex-1 min-h-0 px-4 pb-6">
          <CarouselContent className="h-full">
            {items.map((it) => (
              <CarouselItem key={it.GID} className="h-full basis-1/2 md:basis-1/3 lg:basis-1/4">
                <Tooltip label="View full size" className="h-full w-full">
                  <button
                    type="button"
                    onClick={() => setViewGID(it.GID)}
                    className="group h-full w-full flex items-center justify-center rounded-[8px] border border-line bg-canvas overflow-hidden
                               hover:border-brand transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    <AuthImage
                      path={`/email/gallery/image/${it.GID}`}
                      alt=""
                      className="max-w-full max-h-full object-contain group-hover:scale-[1.02] transition-transform"
                    />
                  </button>
                </Tooltip>
              </CarouselItem>
            ))}
          </CarouselContent>
          {count > 1 && (
            <>
              <CarouselPrevious />
              <CarouselNext />
            </>
          )}
        </Carousel>
      </SheetContent>
    </Sheet>

    <Dialog open={viewGID != null} onOpenChange={(open) => { if (!open) setViewGID(null); }}>
      <DialogContent
        hideClose
        overlayClassName="bg-black/70"
        className="max-w-[92vw] max-h-[90vh] p-0 bg-transparent shadow-none border-none"
      >
        <DialogTitle className="sr-only">Image preview</DialogTitle>
        <DialogClose
          aria-label="Close"
          className="fixed top-4 right-4 w-[34px] h-[34px] rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <i className="ti ti-x text-[18px]" />
        </DialogClose>
        {viewGID != null && (
          <AuthImage
            path={`/email/gallery/image/${viewGID}`}
            alt=""
            className="max-w-[92vw] max-h-[90vh] object-contain rounded-[8px]"
          />
        )}
      </DialogContent>
    </Dialog>
    </>
  );
}
