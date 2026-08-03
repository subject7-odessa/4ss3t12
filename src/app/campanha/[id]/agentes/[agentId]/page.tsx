"use client";

import { useParams } from "next/navigation";
import AgentSheet from "@/components/AgentSheet";

export default function AgentSheetPage() {
  const params = useParams();
  return <AgentSheet agentId={params.agentId as string} />;
}
