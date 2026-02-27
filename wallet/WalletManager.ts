import { english, generateMnemonic, mnemonicToAccount } from "viem/accounts";
import path from "path";
import os from "os";

// ~/.opencash/wallet/key.json
const WALLET_DIR = path.join(os.homedir(), ".opencash", "wallet");
const WALLET_FILE = path.join(WALLET_DIR, "key.json");

interface WalletData {
  mnemonic: string;
}

export class WalletManager {
  /**
   * Generates a new BIP39 mnemonic, saves it, and returns it.
   */
  static async createMnemonic(): Promise<string> {
    const file = Bun.file(WALLET_FILE);
    if (await file.exists()) {
      throw new Error("Wallet already exists. Please backup and remove the existing wallet file first to create a new one: " + WALLET_FILE);
    }

    const mnemonic = generateMnemonic(english);

    const walletData: WalletData = { mnemonic };

    // Ensure the directory exists
    const dirPath = Bun.file(WALLET_DIR);
    if (!(await dirPath.exists())) {
      import("fs").then(fs => fs.mkdirSync(WALLET_DIR, { recursive: true }));
    }

    await Bun.write(file, JSON.stringify(walletData, null, 2));

    return mnemonic;
  }

  /**
   * Loads the saved mnemonic and returns it.
   */
  static async getMnemonic(): Promise<string> {
    const file = Bun.file(WALLET_FILE);
    if (!(await file.exists())) {
      throw new Error("Wallet not found. Run 'create' first.");
    }

    const data: WalletData = await file.json();
    if (!data.mnemonic) {
      throw new Error("Invalid wallet file format");
    }

    return data.mnemonic;
  }

  /**
   * Derives a generic EVM address from mnemonic (useful for base cases).
   */
  static getEVMAddress(mnemonic: string): string {
    const account = mnemonicToAccount(mnemonic);
    return account.address;
  }
}
