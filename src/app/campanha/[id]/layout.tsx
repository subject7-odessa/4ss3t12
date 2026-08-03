import { CampaignProvider } from "@/lib/campaignContext";
import CampaignShell from "@/components/CampaignShell";

export default function CampanhaLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) {
  return (
    <CampaignProvider campaignId={params.id}>
      <CampaignShell campaignId={params.id}>{children}</CampaignShell>
    </CampaignProvider>
  );
}
