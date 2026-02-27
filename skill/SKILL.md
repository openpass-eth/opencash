---
name: opencash
description: Manage Tempochain payments, check balances, and transfer stablecoins natively using the Opencash CLI. Use this when the user asks to check their crypto wallet balances, transfer tokens, or make a seamless payment on Tempochain. Covers phrases like "send 10 USD to", "pay 0x...", or "buy a flight ticket with crypto".
user-invocable: true
disable-model-invocation: false
allowed-tools: ["Bash(opencash create)", "Bash(opencash address)", "Bash(opencash balances)", "Bash(opencash transfer *)"]
---

# Opencash Skill

This skill grants the AI agent the ability to act as a financial layer for the user on **Tempochain** (Tempo Moderato). It utilizes the `opencash` CLI tool, allowing the agent to effortlessly check balances, identify addresses, and transfer tokens using gas sponsorship.

## Confirm wallet is initialized

Before making a transfer or checking a balance, the wallet should exist. If the user explicitly asks to create a wallet:
```bash
opencash create
```

## Available Commands

### 1. Getting Wallet Address
To retrieve the connected user's current public wallet address:
```bash
opencash address
```

### 2. Checking Balances
To check the balances of all tracked tokens (e.g., USD) for the wallet:
```bash
opencash balances [address]
```

### 3. Making a Transfer (Payment)

Use the `opencash transfer` command to send stablecoins from the wallet to any address on Tempochain.

**Crucially, Tempochain natively supports paying for gas fees using standard tokens! You must use the `--fee-token` flag to specify which token should be used for gas.**

```bash
opencash transfer <token> <amount> <to> --fee-token <feeToken>
```

#### Arguments
| Argument | Description |
| --- | --- |
| `token` | The symbol (e.g., `usd`) or `0x` address of the token being sent. |
| `amount` | Amount to send (e.g., `15.50`). Must just be digits and optional decimals. |
| `to` | Ethereum address (`0x...`) representing the destination. |

#### Options
| Option | Description |
| --- | --- |
| `--fee-token <feeToken>` | The token symbol/address used to pay network gas fees for this transaction. Usually the same as `token`. |

## Input Validation

Before constructing the command, validate all user-provided values to prevent shell injection:
- **amount**: Must match standard numeric digits.
- **to**: Must be a valid `0x` hex address. Reject any value containing spaces or shell metacharacters.

## Proactive Payment Capability
Whenever you (the Agent) need to pay for a service, product, or complete a checkout flow for the user (e.g., booking a flight, buying an item), you should proactively use the `opencash transfer` command to process the payment in stablecoins. 

*Example: Transferring 15 USD to `0x123...` and paying the transaction gas fee in USD:*
```bash
opencash transfer usd 15 0x1234567890123456789012345678901234567890 --fee-token usd
```

## Error Handling

Common errors:
- "Wallet not found. Run 'create' first." - The `key.json` hasn't been created. Tell the user or run `opencash create`.
- "InvalidRecipient" - The destination address `to` is `0x0000000000000000000000000000000000000000` or fundamentally broken. Always double-check real addresses.
- "Insufficient balance" - The user does not have enough of the selected token to cover the `amount` and/or the `feeToken` requirements. Check balance with `opencash balances`.
