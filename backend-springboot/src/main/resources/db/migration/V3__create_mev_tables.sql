-- MEV Attacks Table
CREATE TABLE IF NOT EXISTS mev_attacks (
    id BIGSERIAL PRIMARY KEY,
    attack_id VARCHAR(255) UNIQUE NOT NULL,
    attack_type VARCHAR(50) NOT NULL,
    attacker_address VARCHAR(42) NOT NULL,
    victim_address VARCHAR(42) NOT NULL,
    frontrun_tx_hash VARCHAR(66),
    victim_tx_hash VARCHAR(66),
    backrun_tx_hash VARCHAR(66),
    extracted_value DECIMAL(38, 18),
    extracted_value_usd DECIMAL(18, 2),
    block_number BIGINT,
    severity VARCHAR(20) NOT NULL,
    gas_price_front DECIMAL(38, 0),
    gas_price_victim DECIMAL(38, 0),
    gas_price_back DECIMAL(38, 0),
    target_contract VARCHAR(42),
    detected_at TIMESTAMP NOT NULL,
    is_confirmed BOOLEAN DEFAULT FALSE,
    confidence_score DECIMAL(5, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for MEV attacks
CREATE INDEX idx_mev_attacks_attacker ON mev_attacks(attacker_address);
CREATE INDEX idx_mev_attacks_victim ON mev_attacks(victim_address);
CREATE INDEX idx_mev_attacks_block ON mev_attacks(block_number);
CREATE INDEX idx_mev_attacks_detected_at ON mev_attacks(detected_at);
CREATE INDEX idx_mev_attacks_type ON mev_attacks(attack_type);
CREATE INDEX idx_mev_attacks_severity ON mev_attacks(severity);

-- MEV Bots Table
CREATE TABLE IF NOT EXISTS mev_bots (
    id BIGSERIAL PRIMARY KEY,
    bot_address VARCHAR(42) UNIQUE NOT NULL,
    total_attacks INTEGER DEFAULT 0,
    total_extracted_value DECIMAL(38, 18) DEFAULT 0,
    total_extracted_value_usd DECIMAL(18, 2) DEFAULT 0,
    sandwich_attacks INTEGER DEFAULT 0,
    frontrun_attacks INTEGER DEFAULT 0,
    backrun_attacks INTEGER DEFAULT 0,
    arbitrage_attacks INTEGER DEFAULT 0,
    liquidation_attacks INTEGER DEFAULT 0,
    is_blocked BOOLEAN DEFAULT FALSE,
    blocked_at TIMESTAMP,
    first_seen_at TIMESTAMP NOT NULL,
    last_seen_at TIMESTAMP NOT NULL,
    avg_profit_per_attack DECIMAL(38, 18) DEFAULT 0,
    success_rate DECIMAL(5, 2) DEFAULT 0,
    risk_score DECIMAL(5, 2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for MEV bots
CREATE INDEX idx_mev_bots_address ON mev_bots(bot_address);
CREATE INDEX idx_mev_bots_extracted ON mev_bots(total_extracted_value);
CREATE INDEX idx_mev_bots_blocked ON mev_bots(is_blocked);
CREATE INDEX idx_mev_bots_risk ON mev_bots(risk_score);

-- MEV Victims Table
CREATE TABLE IF NOT EXISTS mev_victims (
    id BIGSERIAL PRIMARY KEY,
    victim_address VARCHAR(42) UNIQUE NOT NULL,
    total_losses DECIMAL(38, 18) DEFAULT 0,
    total_losses_usd DECIMAL(18, 2) DEFAULT 0,
    attack_count INTEGER DEFAULT 0,
    sandwich_count INTEGER DEFAULT 0,
    frontrun_count INTEGER DEFAULT 0,
    first_attack_at TIMESTAMP NOT NULL,
    last_attack_at TIMESTAMP NOT NULL,
    avg_loss_per_attack DECIMAL(38, 18) DEFAULT 0,
    is_high_risk BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for MEV victims
CREATE INDEX idx_mev_victims_address ON mev_victims(victim_address);
CREATE INDEX idx_mev_victims_losses ON mev_victims(total_losses);
CREATE INDEX idx_mev_victims_high_risk ON mev_victims(is_high_risk);
CREATE INDEX idx_mev_victims_last_attack ON mev_victims(last_attack_at);

-- Add comments for documentation
COMMENT ON TABLE mev_attacks IS 'Stores detected MEV attacks including sandwich, frontrun, and backrun attacks';
COMMENT ON TABLE mev_bots IS 'Tracks MEV bot addresses and their attack statistics';
COMMENT ON TABLE mev_victims IS 'Tracks victims of MEV attacks and their losses';
