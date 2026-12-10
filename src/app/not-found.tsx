import Link from "next/link";
import { ArrowLeft, ScanLine } from "lucide-react";
import { Empty } from "@/components/ui/sections";
export default function NotFound() {
  return (
    <div className="shell interior">
      <Empty title="Record not found" icon={ScanLine}>
        The page or Pokémon you requested is unavailable.
      </Empty>
      <div className="load-more">
        <Link href="/pokedex" className="button primary">
          <ArrowLeft size={16} /> Return to the Pokédex
        </Link>
      </div>
    </div>
  );
}
