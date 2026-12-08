import { SheetSkeleton } from "@/components/developer-pro/sheet/sheet-skeleton";
import { loopPage } from "@/components/developer-pro/loop-ui";

export default function SheetLoading() {
  return (
    <main id="main-content" className={loopPage}>
      <SheetSkeleton />
    </main>
  );
}
