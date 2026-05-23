import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export const TransactionSchema = z.object({
  wallet_id: z.string().uuid(),
  amount: z.number().positive(),
  fee: z.number().nonnegative(),
  type: z.enum(['deposit', 'withdrawal', 'transfer', 'card_payment', 'commission']),
  description: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

export class WalletService {
  /**
   * Récupère le solde et l'historique complet d'un portefeuille
   */
  static async getWalletDetails(profileId: string) {
    const { data, error } = await supabase
      .from('wallets')
      .select(`
        *,
        transactions (
          id,
          amount,
          fee,
          type,
          status,
          description,
          created_at
        )
      `)
      .eq('profile_id', profileId)
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Enregistre une transaction (Dépôt/Retrait MonCash/NatCash)
   */
  static async processExternalTransaction(profileId: string, amount: number, provider: 'moncash' | 'natcash', type: 'deposit' | 'withdrawal') {
    const feeRate = 0.015; // 1.5% en phase normale
    const fee = amount * feeRate;

    const { data: wallet } = await supabase
      .from('wallets')
      .select('id')
      .eq('profile_id', profileId)
      .single();

    if (!wallet) throw new Error("Wallet non trouvé");

    const { data, error } = await supabase
      .from('transactions')
      .insert({
        wallet_id: wallet.id,
        amount: type === 'deposit' ? amount : -amount,
        fee: fee,
        type: type,
        status: 'pending', // Attente de confirmation du provider
        description: `${type === 'deposit' ? 'Dépôt' : 'Retrait'} via ${provider}`,
        metadata: { provider, external_id: `EXT-${Math.random().toString(36).substr(2, 9).toUpperCase()}` }
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Simulation du webhook de confirmation de paiement
   */
  static async confirmTransaction(transactionId: string) {
    const { data, error } = await supabase
      .from('transactions')
      .update({ status: 'completed' })
      .eq('id', transactionId)
      .select()
      .single();

    if (error) throw error;

    // Le trigger SQL 'on_transaction_completed' s'occupera de distribuer les commissions
    return data;
  }
}
