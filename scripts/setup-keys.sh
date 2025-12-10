#!/bin/bash

echo "🔐 Setting up keypairs for Anchor programs..."

# Create directories
mkdir -p keys

echo "Generating Program 1 keypair..."
solana-keygen new --no-passphrase --force --outfile keys/program1.json

echo "Generating Program 2 keypair..."
solana-keygen new --no-passphrase --force --outfile keys/program2.json

echo ""
echo "✅ Keypairs generated successfully!"
echo ""

# Display addresses
echo "=== PUBLIC ADDRESSES ==="
echo "Program 1: $(solana address -k keys/program1.json)"
echo "Program 2: $(solana address -k keys/program2.json)"

echo ""
echo "📝 Add to your .env file:"
echo "PROGRAM1_PAYER=./keys/program1.json"
echo "PROGRAM2_PAYER=./keys/program2.json"

echo ""
echo "💰 To fund these wallets (devnet):"
echo "solana airdrop 2 \$(solana address -k keys/program1.json) --url devnet"
echo "solana airdrop 2 \$(solana address -k keys/program2.json) --url devnet"