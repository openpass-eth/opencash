import {
  createClient,
  http,
  publicActions,
  walletActions,
  parseUnits,
  formatUnits,
  erc20Abi,
  type Address
} from "viem";
import { mnemonicToAccount } from "viem/accounts";
import { tempoModerato } from "viem/chains";
import { tempoActions } from "viem/tempo";
import { TEMPO_CONFIG } from "../config/tempo.js";

export class TempoProvider {
  /**
   * Transfers a token on Tempochain using token.transferSync
   */
  static async transfer(
    mnemonic: string,
    tokenAddressOrSymbol: string,
    amountStr: string,
    toAddress: Address,
    feeTokenAddressOrSymbol?: string
  ): Promise<void> {
    const account = mnemonicToAccount(mnemonic);

    // Resolve token address (from config or use as raw address)
    const token = this.resolveToken(tokenAddressOrSymbol);
    const parsedAmount = parseUnits(amountStr, token.decimals);

    // Setup fee token if provided
    let feeTokenParams = {};
    if (feeTokenAddressOrSymbol) {
      const feeToken = this.resolveToken(feeTokenAddressOrSymbol);
      feeTokenParams = { feeToken: feeToken.address };
    }

    // Initialize Tempo Client
    // We extend the public and wallet actions along with tempoActions
    const client = createClient({
      account,
      chain: tempoModerato,
      transport: http(TEMPO_CONFIG.rpcUrl),
    })
      .extend(publicActions)
      .extend(walletActions)
      .extend(tempoActions());

    console.log(`Sending ${amountStr} of token ${token.address} to ${toAddress} on Tempochain...`);
    if (feeTokenParams.hasOwnProperty('feeToken')) {
      console.log(`Paying fees in token: ${feeTokenParams['feeToken' as keyof typeof feeTokenParams]}`);
    }

    try {
      // Use Tempo-specific transfer action
      const { receipt } = await client.token.transferSync({
        amount: parsedAmount,
        to: toAddress,
        token: token.address,
        ...feeTokenParams
      });

      console.log(`Transaction sent and confirmed! Hash: ${receipt.transactionHash}`);
    } catch (error: any) {
      console.error(`Error during Tempo transfer: ${error.message || error}`);
      throw error;
    }
  }

  /**
   * Queries the token balances of all configured tokens for a given address
   */
  static async balances(
    ownerAddress: Address
  ): Promise<Record<string, string>> {
    const client = createClient({
      chain: tempoModerato,
      transport: http(TEMPO_CONFIG.rpcUrl),
    }).extend(publicActions);

    console.log(`Querying balances for ${ownerAddress}...`);

    const results: Record<string, string> = {};

    try {
      const tokens = Object.values(TEMPO_CONFIG.tokens);
      for (const token of tokens) {
        const balance = await client.readContract({
          address: token.address,
          abi: erc20Abi,
          functionName: "balanceOf",
          args: [ownerAddress],
        });

        results[token.symbol] = formatUnits(balance, token.decimals);
      }

      return results;
    } catch (error: any) {
      console.error(`Error during balances query: ${error.message || error}`);
      throw error;
    }
  }

  /**
   * Helper to resolve token symbol to address if it exists in config, otherwise assume it's a raw address.
   * Default decimals is 18 if raw address is passed and unknown, ideally should be fetched from contract.
   */
  private static resolveToken(addressOrSymbol: string) {
    const lower = addressOrSymbol.toLowerCase();
    const configuredToken = TEMPO_CONFIG.tokens[lower];

    if (configuredToken) {
      return configuredToken;
    }

    // If it looks like an address, return a mock TokenDetails structure
    if (addressOrSymbol.startsWith("0x") && addressOrSymbol.length === 42) {
      return {
        symbol: "UNKNOWN",
        address: addressOrSymbol as Address,
        decimals: 18 // Defaulting to 18 for unknown raw addresses
      };
    }

    throw new Error(`Token ${addressOrSymbol} is neither a known symbol nor a valid address.`);
  }
}
