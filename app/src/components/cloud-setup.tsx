/**
 * Mirli Cloud in the first-run setup: one of the places renders can go when
 * nothing runs on this computer. It registers with the setup's generic list
 * (lib/setup-options.ts) and is offered only when the server lists the
 * "cloud" feature. Imported once from main.tsx for the registration.
 */

import { CloudAccountPanel } from "@/components/cloud-settings";
import { CloudIcon } from "@/lib/icons";
import { useCloud } from "@/lib/queries";
import { registerSetupOption } from "@/lib/setup-options";

function CloudSetupPanel() {
  const { data: cloud } = useCloud();
  return (
    <div className="space-y-2">
      <p className="flex items-center gap-1.5 text-sm font-medium">
        <CloudIcon className="size-4" aria-hidden="true" />
        Mirli Cloud
      </p>
      <p className="text-muted-foreground text-xs leading-relaxed">
        Mirli Cloud runs the models for you. Sign in in your browser; renders are paid for with credits, and a
        render that fails is never charged.
      </p>
      {cloud ? <CloudAccountPanel status={cloud} /> : null}
    </div>
  );
}

registerSetupOption({ id: "cloud", feature: "cloud", label: "Mirli Cloud", Panel: CloudSetupPanel });
