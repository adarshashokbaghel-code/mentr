import { DevProHero } from "@/components/developer-pro/devpro-hero";
import { loopPage } from "@/components/developer-pro/loop-ui";

export function DeveloperProLanding() {
  return (
    <div className={loopPage}>
      <DevProHero />
    </div>
  );
}
