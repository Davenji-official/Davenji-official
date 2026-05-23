import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export class ReferralService {
  /**
   * Récupère la structure complète du réseau et les gains
   */
  static async getFullReferralStats(profileId: string) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('referral_code, is_ambassador, is_elite')
      .eq('id', profileId)
      .single();

    // Nombre de filleuls directs (Niveau 1)
    const { count: lvl1Count } = await supabase
      .from('profiles')
      .select('id', { count: 'exact' })
      .eq('referred_by', profileId);

    // Gains totaux par niveau
    const { data: earnings } = await supabase
      .from('referral_earnings')
      .select('amount, level')
      .eq('profile_id', profileId);

    const breakdown = {
      lvl1: earnings?.filter(e => e.level === 1).reduce((s, e) => s + Number(e.amount), 0) || 0,
      lvl2: earnings?.filter(e => e.level === 2).reduce((s, e) => s + Number(e.amount), 0) || 0,
      lvl3: earnings?.filter(e => e.level === 3).reduce((s, e) => s + Number(e.amount), 0) || 0,
    };

    return {
      profile,
      stats: {
        directCount: lvl1Count || 0,
        totalEarnings: breakdown.lvl1 + breakdown.lvl2 + breakdown.lvl3,
        breakdown
      }
    };
  }

  /**
   * Génère un nouveau code de parrainage unique
   */
  static async generateUniqueCode(username: string): Promise<string> {
    const base = username.toUpperCase().slice(0, 5);
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `${base}${random}`;
  }
}
