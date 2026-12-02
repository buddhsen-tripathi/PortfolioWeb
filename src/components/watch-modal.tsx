"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const SeikoWatchIllustration = dynamic(
  () =>
    import("@/components/illustrations/watch-illustration").then(
      (mod) => mod.SeikoWatchIllustration
    ),
  { ssr: false }
);

export default function SeikoWatchModal({ children }) {
  const [open, setOpen] = useState(false);
  const [time, setTime] = useState<Date | null>(null);
  const [tz, setTz] = useState("");

  // Read the clock as the modal opens, then tick while it stays open.
  const handleOpenChange = (next: boolean) => {
    if (next) {
      setTz(Intl.DateTimeFormat().resolvedOptions().timeZone);
      setTime(new Date());
    }
    setOpen(next);
  };

  useEffect(() => {
    if (!open) return;
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, [open]);

  const timeLabel = time
    ? time.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : "";
  const dateLabel = time
    ? time.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="left-0! top-0! flex h-screen max-w-none! translate-x-0! translate-y-0! flex-col items-center justify-center gap-6 rounded-none border-none bg-background p-6 shadow-none data-[state=closed]:duration-300 data-[state=open]:duration-500 sm:w-screen">
        <DialogTitle className="sr-only">Watch view</DialogTitle>
        <DialogDescription className="sr-only">
          Shows the current local date, time, and timezone.
        </DialogDescription>
        {open && <SeikoWatchIllustration />}
        <div className="flex flex-col items-center gap-1 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
          <span>{dateLabel}</span>
          <span>{timeLabel}</span>
          <span className="text-[10px] normal-case tracking-normal text-muted-foreground/60">
            {tz}
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
