import { AptitudeSkeleton } from "@/components/developer-pro/aptitude/aptitude-skeleton";
import { loopPage } from "@/components/developer-pro/loop-ui";

export default function AptitudeLoading() {
  return (
    <main id="main-content" className={loopPage}>
      <AptitudeSkeleton />
    </main>
  );
}
