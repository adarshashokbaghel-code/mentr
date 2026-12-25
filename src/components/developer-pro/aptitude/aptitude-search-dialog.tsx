"use client";

import { CompanyMark } from "@/components/developer-pro/sheet/company-mark";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { APTITUDE_COMPANY_PACKS } from "@/lib/developer-pro/aptitude";
import { cn } from "@/lib/utils";
import { Dialog as DialogPrimitive } from "radix-ui";

export function AptitudeSearchDialog({
  open,
  onClose,
  counts,
  activeCompanyId,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  counts: Record<string, number>;
  activeCompanyId: string;
  onSelect: (companyId: string) => void;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogPortal>
        <DialogOverlay className="bg-type/25 backdrop-blur-[1px]" />
        <DialogPrimitive.Content
          data-slot="dialog-content"
          className={cn(
            "loop-ground loop-company-search fixed top-[max(0.75rem,env(safe-area-inset-top))] left-1/2 z-[100] flex max-h-[min(85dvh,calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-1rem))] w-[min(100%-2rem,420px)] -translate-x-1/2 flex-col",
            "overflow-hidden rounded-xl border border-rule bg-loop-card pb-[env(safe-area-inset-bottom)] text-type",
            "shadow-[0_16px_48px_rgba(23,22,26,0.14)]",
            "outline-none duration-150",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
            "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
          )}
        >
          <DialogHeader className="sr-only">
            <DialogTitle>Search companies</DialogTitle>
            <DialogDescription>Filter and open a company aptitude pack.</DialogDescription>
          </DialogHeader>

          <Command
            className="min-h-0 flex-1 rounded-xl"
            filter={(value, search) => {
              const v = value.toLowerCase();
              const s = search.trim().toLowerCase();
              if (!s) return 1;
              return v.includes(s) ? 1 : 0;
            }}
          >
            <CommandInput placeholder="Search companies…" />
            <CommandList>
              <CommandEmpty>No companies match.</CommandEmpty>
              <CommandGroup heading="Company packs">
                <CommandItem
                  value="All companies aptitude"
                  onSelect={() => {
                    onSelect("");
                    onClose();
                  }}
                  className={cn(
                    "rounded-lg text-type",
                    !activeCompanyId && "bg-cobalt-50 data-[selected=true]:bg-cobalt-50",
                  )}
                >
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-field font-loop text-[11px] font-medium text-type">
                    All
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-loop text-[14px] font-medium text-type">
                      All companies
                    </span>
                    <span className="mt-0.5 block truncate font-loop text-[12px] text-quiet">
                      Math · logical · verbal
                    </span>
                  </span>
                </CommandItem>
                {APTITUDE_COMPANY_PACKS.map((pack) => {
                  const active = pack.id === activeCompanyId;
                  return (
                    <CommandItem
                      key={pack.id}
                      value={`${pack.name} ${pack.blurb}`}
                      onSelect={() => {
                        onSelect(pack.id);
                        onClose();
                      }}
                      className={cn(
                        "rounded-lg text-type",
                        active && "bg-cobalt-50 data-[selected=true]:bg-cobalt-50",
                      )}
                    >
                      <CompanyMark src={pack.logo} name={pack.name} size="sm" variant="plain" />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate font-loop text-[14px] font-medium text-type">
                            {pack.name}
                          </span>
                          {active ? (
                            <span className="loop-company-search-active shrink-0 font-loop-mono text-[9px] uppercase tracking-wider text-cobalt-500">
                              Active
                            </span>
                          ) : null}
                        </span>
                        <span className="mt-0.5 block truncate font-loop text-[12px] text-quiet">
                          {pack.blurb}
                        </span>
                      </span>
                      <span className="shrink-0 font-loop-mono text-[11px] tabular-nums text-faint">
                        {counts[pack.id] ?? ""}
                      </span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
            <div className="flex items-center justify-between border-t border-rule px-3 py-2">
              <span className="font-loop-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                Esc
              </span>
              <span className="font-loop text-[11px] text-faint">
                {APTITUDE_COMPANY_PACKS.length} packs
              </span>
            </div>
          </Command>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
