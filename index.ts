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

program.parse(process.argv);
