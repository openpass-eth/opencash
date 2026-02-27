import { tempoModerato } from "viem/chains";

export interface TokenDetails {
  symbol: string;
  address: `0x${string}`;
  decimals: number;
}

export interface TempoConfig {
  id: number;
  name: string;
  rpcUrl: string;
  tokens: Record<string, TokenDetails>;
}

// Popular stablecoin addresses on Tempochain Moderato (example/mock addresses, replace with real ones if known)
// Can be extended with other chains if needed in the future, but currently focused exclusively on Tempo Moderato
export const TEMPO_CONFIG: TempoConfig = {
  id: tempoModerato.id,
  name: tempoModerato.name,
  rpcUrl: tempoModerato.rpcUrls.default.http[0],
  tokens: {
    usd: { symbol: "USD", address: "0x20c0000000000000000000000000000000000001", decimals: 6 },
    // Add other relevant tokens here
  }
};
