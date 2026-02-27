#!/usr/bin/env bun
import { Command } from "commander";
import { WalletManager } from "./wallet/WalletManager.js";
import { TempoProvider } from "./chain/TempoProvider.js";
import type { Address } from "viem";

const program = new Command();

program
  .name("opencash")
  .description("Tempochain Stablecoin CLI Wallet")
  .version("1.0.0");

program
  .command("create")
  .description("Create new BIP39 seeds and store them")
  .action(async () => {
    try {
      const mnemonic = await WalletManager.createMnemonic();
      const address = WalletManager.getEVMAddress(mnemonic);

      console.log("✅ Wallet successfully created.");
      console.log(`Address: ${address}`);
    } catch (error: any) {
      console.error("Error creating wallet:", error.message);
    }
  });

program
  .command("address")
  .description("Get current wallet address")
  .action(async () => {
    try {
      const mnemonic = await WalletManager.getMnemonic();
      const address = WalletManager.getEVMAddress(mnemonic);

      console.log(`Address: ${address}`);
    } catch (error: any) {
      console.error("Error loading wallet:", error.message);
    }
  });

program
  .command("transfer <token> <amount> <to>")
  .description("Transfer stablecoin on Tempochain")
  .option("-f, --fee-token <feeToken>", "Token address or symbol to pay fees with")
  .action(async (token, amount, to, options) => {
    try {
      const mnemonic = await WalletManager.getMnemonic();
      await TempoProvider.transfer(mnemonic, token, amount, to as Address, options.feeToken);
    } catch (error: any) {
      console.error("Error executing transfer:", error.message);
    }
  });

program
  .command("balances [address]")
  .description("Get all token balances on Tempochain. Defaults to the wallet's own address if not provided.")
  .action(async (addressParam) => {
    try {
      let ownerAddress = addressParam as Address;

      // If no address is strictly passed, default to the created wallet address
      if (!ownerAddress) {
        const mnemonic = await WalletManager.getMnemonic();
        ownerAddress = WalletManager.getEVMAddress(mnemonic) as Address;
      }

      const balances = await TempoProvider.balances(ownerAddress);
      console.log("\nBalances:");
      for (const [symbol, amount] of Object.entries(balances)) {
        console.log(`- ${symbol}: ${amount}`);
      }
      console.log("");
    } catch (error: any) {
      console.error("Error querying balances:", error.message);
    }
  });

program.parse(process.argv);
