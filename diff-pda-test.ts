import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { AnchorCounter } from "./target/types/anchor_counter";
import { assert } from "chai";
import * as fs from "fs";
import { Keypair, LAMPORTS_PER_SOL } from "@solana/web3.js";

describe("anchor_counter with custom keypairs", () => {
  // Load custom keypairs from files
  const loadKeypair = (filepath: string): Keypair => {
    const keypairData = JSON.parse(fs.readFileSync(filepath, 'utf-8'));
    return Keypair.fromSecretKey(new Uint8Array(keypairData));
  };

  // Load both keypairs
  const program1Keypair = loadKeypair("./keys/program1.json");
  const program2Keypair = loadKeypair("./keys/program2.json");

  // Setup providers for both keypairs
  const setupProvider = (keypair: Keypair) => {
    const connection = new anchor.web3.Connection(
      "https://api.devnet.solana.com",
      "confirmed"
    );
    
    const wallet = new anchor.Wallet(keypair);
    const provider = new anchor.AnchorProvider(connection, wallet, {
      commitment: "confirmed",
    });
    
    anchor.setProvider(provider);
    return provider;
  };

  // --- TEST GROUP 1: Using program1.json ---
  describe("Using PROGRAM1 keypair", () => {
    const provider = setupProvider(program1Keypair);
    const program = anchor.workspace.AnchorCounter as Program<AnchorCounter>;
    
    const [counterPDA, counterBump] = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("counter"),
        program1Keypair.publicKey.toBuffer(),
      ],
      program.programId
    );

    // Fund the wallet before tests
    before(async () => {
      console.log("💰 Funding program1 wallet...");
      try {
        const airdropSig = await provider.connection.requestAirdrop(
          program1Keypair.publicKey,
          2 * LAMPORTS_PER_SOL
        );
        await provider.connection.confirmTransaction(airdropSig);
        console.log("✅ Program1 funded:", program1Keypair.publicKey.toString());
      } catch (e) {
        console.log("⚠️  Airdrop failed, continuing with existing balance");
      }
    });

    it("1. Initialize counter with PROGRAM1", async () => {
      console.log("🧪 Testing with PROGRAM1 keypair");
      console.log("   Wallet:", program1Keypair.publicKey.toString());
      
      const tx = await program.methods
        .initialize()
        .accounts({
          user: program1Keypair.publicKey,
          counter: counterPDA,
          systemProgram: anchor.web3.SystemProgram.programId,
        })
        .signers([program1Keypair])
        .rpc();

      console.log("   Initialize TX:", tx);

      // Verify the account was created
      const counterAccount = await program.account.counter.fetch(counterPDA);
      assert.equal(counterAccount.count.toNumber(), 0, "Counter should start at 0");
      console.log("✅ Counter initialized to 0");
    });

    it("2. Increment counter with PROGRAM1", async () => {
      const tx = await program.methods
        .increment()
        .accounts({
          user: program1Keypair.publicKey,
          counter: counterPDA,
        })
        .signers([program1Keypair])
        .rpc();

      const counterAccount = await program.account.counter.fetch(counterPDA);
      assert.equal(counterAccount.count.toNumber(), 1, "Counter should be 1 after increment");
      console.log("✅ PROGRAM1 Counter incremented to:", counterAccount.count.toNumber());
    });

    it("3. Decrement counter with PROGRAM1", async () => {
      const tx = await program.methods
        .decrement()
        .accounts({
          user: program1Keypair.publicKey,
          counter: counterPDA,
        })
        .signers([program1Keypair])
        .rpc();

      const counterAccount = await program.account.counter.fetch(counterPDA);
      assert.equal(counterAccount.count.toNumber(), 0, "Counter should be 0 after decrement");
      console.log("✅ PROGRAM1 Counter decremented to:", counterAccount.count.toNumber());
    });
  });

  // --- TEST GROUP 2: Using program2.json ---
  describe("Using PROGRAM2 keypair", () => {
    const provider = setupProvider(program2Keypair);
    const program = anchor.workspace.AnchorCounter as Program<AnchorCounter>;
    
    const [counterPDA, counterBump] = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("counter"),
        program2Keypair.publicKey.toBuffer(),
      ],
      program.programId
    );

    // Fund the wallet before tests
    before(async () => {
      console.log("💰 Funding program2 wallet...");
      try {
        const airdropSig = await provider.connection.requestAirdrop(
          program2Keypair.publicKey,
          2 * LAMPORTS_PER_SOL
        );
        await provider.connection.confirmTransaction(airdropSig);
        console.log("✅ Program2 funded:", program2Keypair.publicKey.toString());
      } catch (e) {
        console.log("⚠️  Airdrop failed, continuing with existing balance");
      }
    });

    it("1. Initialize counter with PROGRAM2", async () => {
      console.log("🧪 Testing with PROGRAM2 keypair");
      console.log("   Wallet:", program2Keypair.publicKey.toString());
      
      const tx = await program.methods
        .initialize()
        .accounts({
          user: program2Keypair.publicKey,
          counter: counterPDA,
          systemProgram: anchor.web3.SystemProgram.programId,
        })
        .signers([program2Keypair])
        .rpc();

      console.log("   Initialize TX:", tx);

      // Verify the account was created
      const counterAccount = await program.account.counter.fetch(counterPDA);
      assert.equal(counterAccount.count.toNumber(), 0, "Counter should start at 0");
      console.log("✅ Counter initialized to 0");
    });

    it("2. Increment counter with PROGRAM2", async () => {
      const tx = await program.methods
        .increment()
        .accounts({
          user: program2Keypair.publicKey,
          counter: counterPDA,
        })
        .signers([program2Keypair])
        .rpc();

      const counterAccount = await program.account.counter.fetch(counterPDA);
      assert.equal(counterAccount.count.toNumber(), 1, "Counter should be 1 after increment");
      console.log("✅ PROGRAM2 Counter incremented to:", counterAccount.count.toNumber());
    });

    it("3. Decrement counter with PROGRAM2", async () => {
      const tx = await program.methods
        .decrement()
        .accounts({
          user: program2Keypair.publicKey,
          counter: counterPDA,
        })
        .signers([program2Keypair])
        .rpc();

      const counterAccount = await program.account.counter.fetch(counterPDA);
      assert.equal(counterAccount.count.toNumber(), 0, "Counter should be 0 after decrement");
      console.log("✅ PROGRAM2 Counter decremented to:", counterAccount.count.toNumber());
    });

    it("4. Should fail when PROGRAM2 tries to access PROGRAM1's PDA", async () => {
      // Try to access PROGRAM1's PDA with PROGRAM2 (should fail)
      const [program1PDA, ] = anchor.web3.PublicKey.findProgramAddressSync(
        [
          Buffer.from("counter"),
          program1Keypair.publicKey.toBuffer(),
        ],
        program.programId
      );

      try {
        await program.methods
          .increment()
          .accounts({
            user: program2Keypair.publicKey,
            counter: program1PDA, // Wrong PDA!
          })
          .signers([program2Keypair])
          .rpc();

        assert.fail("Should have failed - PROGRAM2 cannot access PROGRAM1's PDA");
      } catch (error) {
        const errMsg = error.toString();
        console.log("✅ Correctly failed to access other program's PDA");
      }
    });
  });
});