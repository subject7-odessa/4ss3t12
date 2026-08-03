"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Campaign, CampaignMember, Permissions } from "@/lib/types";

interface CampaignCtx {
  campaign: Campaign | null;
  me: CampaignMember | null;
  userId: string;
  loading: boolean;
  isMestre: boolean;
  can: (perm: keyof Permissions) => boolean;
  refresh: () => Promise<void>;
}

const Ctx = createContext<CampaignCtx | null>(null);

export function CampaignProvider({ campaignId, children }: { campaignId: string; children: React.ReactNode }) {
  const supabase = createClient();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [me, setMe] = useState<CampaignMember | null>(null);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setUserId(user.id);

    const [{ data: camp }, { data: member }] = await Promise.all([
      supabase.from("campaigns").select("*").eq("id", campaignId).single(),
      supabase.from("campaign_members").select("*").eq("campaign_id", campaignId).eq("profile_id", user.id).single(),
    ]);
    setCampaign(camp as Campaign);
    setMe(member as CampaignMember);
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaignId]);

  useEffect(() => { refresh(); }, [refresh]);

  const isMestre = me?.role === "mestre";
  const can = (perm: keyof Permissions) => !!(isMestre || me?.permissions?.[perm]);

  return (
    <Ctx.Provider value={{ campaign, me, userId, loading, isMestre, can, refresh }}>
      {children}
    </Ctx.Provider>
  );
}

export function useCampaign() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCampaign precisa estar dentro de CampaignProvider");
  return ctx;
}
