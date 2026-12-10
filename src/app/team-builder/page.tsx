import { Suspense } from "react";
import { ShieldPlus } from "lucide-react";
import { TeamBuilder } from "@/features/team";
import { PageIntro } from "@/components/ui/sections";
export const metadata = {
  title: "Team Builder",
  alternates: { canonical: "/team-builder" },
};
export default function Page() {
  return (
    <div className="shell interior">
      <PageIntro
        label="Team lab"
        title="Team Builder"
        description="Assemble a roster, check its defensive coverage, and save or share your lineup."
        icon={ShieldPlus}
      />
      <Suspense fallback={<p role="status">Loading team…</p>}>
        <TeamBuilder />
      </Suspense>
    </div>
  );
}
