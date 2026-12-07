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
import { companyProblemCount, type SheetCompany, type SheetProblem } from "@/lib/developer-pro/sheet";
import { cn } from "@/lib/utils";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useMemo } from "react";

/**
 * Company pack picker — cmdk command dialog pattern
 * (21st.dev Origin UI Command / Efferd Search Modal stack).
 */
export function CompanySearchDialog({
  open,
  onClose,
  companies,
  problems,
  activeCompanyId,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  companies: SheetCompany[];
  problems: SheetProblem[];
  activeCompanyId: string;
  onSelect: (companyId: string) => void;
}) {
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of companies) map.set(c.id, companyProblemCount(problems, c.id));
    return map;
  }, [companies, problems]);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogPortal>
        {/* Very light dim — almost no blur */}
        <DialogOverlay className="bg-type/25 backdrop-blur-[1px]" />
        <DialogPrimitive.Content
          data-slot="dialog-content"
          className={cn(
            "fixed top-[16%] left-1/2 z-[100] w-[min(100%-2rem,420px)] -translate-x-1/2",
            "overflow-hidden rounded-xl border border-rule bg-loop-card",
            "shadow-[0_16px_48px_rgba(23,22,26,0.14)]",
            "outline-none duration-150",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
            "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
          )}
        >
          <DialogHeader className="sr-only">
            <DialogTitle>Search companies</DialogTitle>
            <DialogDescription>Filter and open a company pack.</DialogDescription>
          </DialogHeader>

          <Command
            className="rounded-xl"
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
                {companies.map((c) => {
                  const count = counts.get(c.id) ?? 0;
                  const active = c.id === activeCompanyId;
                  return (
                    <CommandItem
                      key={c.id}
                      value={`${c.name} ${c.focus} ${c.difficultyBand} ${c.note}`}
                      onSelect={() => {
                        onSelect(c.id);
                        onClose();
                      }}
                      className={cn(
                        "rounded-lg",
                        active && "data-[selected=true]:bg-cobalt-50",
                      )}
                    >
                      <CompanyMark src={c.logo} name={c.name} size="sm" variant="plain" />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate font-loop text-[14px] font-medium text-type">
                            {c.name}
                          </span>
                          {active ? (
                            <span className="shrink-0 font-loop-mono text-[9px] uppercase tracking-wider text-cobalt-500">
                              Active
                            </span>
                          ) : null}
                        </span>
                        <span className="mt-0.5 block truncate font-loop text-[12px] text-quiet">
                          {c.focus}
                        </span>
                      </span>
                      <span className="shrink-0 font-loop-mono text-[11px] tabular-nums text-faint">
                        {count}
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
                {companies.length} packs
              </span>
            </div>
          </Command>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
