-- Migration complète pour Katkob
-- Powered by Fibraxa

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";
CREATE EXTENSION IF NOT EXISTS "vector";

-- Tables

-- Profils Utilisateurs
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  referral_code TEXT UNIQUE NOT NULL,
  referred_by UUID REFERENCES profiles(id),
  is_ambassador BOOLEAN DEFAULT FALSE,
  is_elite BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Portefeuilles
CREATE TABLE wallets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  currency TEXT DEFAULT 'USD',
  balance DECIMAL(15, 2) DEFAULT 0.00,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(profile_id, currency)
);

-- Cartes Visa Virtuelles
CREATE TABLE virtual_cards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  card_number_masked TEXT NOT NULL,
  expiry_date TEXT NOT NULL,
  cvv_masked TEXT NOT NULL,
  status TEXT DEFAULT 'active', -- active, frozen, cancelled
  spending_limit DECIMAL(15, 2) DEFAULT 1000.00,
  current_spending DECIMAL(15, 2) DEFAULT 0.00,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transactions
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  amount DECIMAL(15, 2) NOT NULL,
  fee DECIMAL(15, 2) NOT NULL,
  type TEXT NOT NULL, -- deposit, withdrawal, transfer, card_payment, commission
  status TEXT DEFAULT 'pending', -- pending, completed, failed
  description TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Commissions de Parrainage
CREATE TABLE referral_earnings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES profiles(id),
  source_transaction_id UUID NOT NULL REFERENCES transactions(id),
  amount DECIMAL(15, 2) NOT NULL,
  level INTEGER NOT NULL, -- 1, 2, 3
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE virtual_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE referral_earnings ENABLE ROW LEVEL SECURITY;

-- Fonctions SQL

-- Distribution des commissions (Logique 3 niveaux + Elite)
CREATE OR REPLACE FUNCTION distribute_referral_commissions()
RETURNS TRIGGER AS $$
DECLARE
    v_owner_id UUID;
    v_ref1_id UUID;
    v_ref2_id UUID;
    v_ref3_id UUID;
    v_rate1 DECIMAL;
    v_rate2 DECIMAL := 0.05;
    v_rate3 DECIMAL := 0.02;
    v_is_elite BOOLEAN;
    v_is_launch_phase BOOLEAN;
    v_wallet_id_1 UUID;
    v_wallet_id_2 UUID;
    v_wallet_id_3 UUID;
BEGIN
    -- On considère la phase de lancement si on est dans les 6 premiers mois du projet
    -- Pour la démo, on peut aussi utiliser une variable globale ou un check de date
    v_is_launch_phase := (NOW() < '2024-11-22'::timestamp); -- Exemple de date de fin de lancement

    IF NEW.status = 'completed' AND NEW.fee > 0 AND NEW.type != 'commission' THEN
        SELECT profile_id INTO v_owner_id FROM wallets WHERE id = NEW.wallet_id;

        -- Niveau 1
        SELECT referred_by INTO v_ref1_id FROM profiles WHERE id = v_owner_id;

        IF v_ref1_id IS NOT NULL THEN
            IF v_is_launch_phase THEN
                v_rate1 := 0.15;
            ELSE
                SELECT is_elite INTO v_is_elite FROM profiles WHERE id = v_ref1_id;
                v_rate1 := CASE WHEN v_is_elite THEN 0.25 ELSE 0.20 END;
            END IF;

            -- Créditer Niveau 1
            SELECT id INTO v_wallet_id_1 FROM wallets WHERE profile_id = v_ref1_id AND currency = 'USD';
            IF v_wallet_id_1 IS NOT NULL THEN
                INSERT INTO referral_earnings (profile_id, source_transaction_id, amount, level)
                VALUES (v_ref1_id, NEW.id, NEW.fee * v_rate1, 1);

                UPDATE wallets SET balance = balance + (NEW.fee * v_rate1) WHERE id = v_wallet_id_1;
            END IF;

            -- Pas de niveaux 2 et 3 en phase de lancement
            IF NOT v_is_launch_phase THEN
                -- Niveau 2
                SELECT referred_by INTO v_ref2_id FROM profiles WHERE id = v_ref1_id;
                IF v_ref2_id IS NOT NULL THEN
                    SELECT id INTO v_wallet_id_2 FROM wallets WHERE profile_id = v_ref2_id AND currency = 'USD';
                    IF v_wallet_id_2 IS NOT NULL THEN
                        INSERT INTO referral_earnings (profile_id, source_transaction_id, amount, level)
                        VALUES (v_ref2_id, NEW.id, NEW.fee * v_rate2, 2);
                        UPDATE wallets SET balance = balance + (NEW.fee * v_rate2) WHERE id = v_wallet_id_2;
                    END IF;

                    -- Niveau 3
                    SELECT referred_by INTO v_ref3_id FROM profiles WHERE id = v_ref2_id;
                    IF v_ref3_id IS NOT NULL THEN
                        SELECT id INTO v_wallet_id_3 FROM wallets WHERE profile_id = v_ref3_id AND currency = 'USD';
                        IF v_wallet_id_3 IS NOT NULL THEN
                            INSERT INTO referral_earnings (profile_id, source_transaction_id, amount, level)
                            VALUES (v_ref3_id, NEW.id, NEW.fee * v_rate3, 3);
                            UPDATE wallets SET balance = balance + (NEW.fee * v_rate3) WHERE id = v_wallet_id_3;
                        END IF;
                    END IF;
                END IF;
            END IF;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_transaction_completed
AFTER UPDATE OF status ON transactions
FOR EACH ROW
WHEN (NEW.status = 'completed')
EXECUTE FUNCTION distribute_referral_commissions();
