import { config } from "dotenv";
import express from "express";
import { paymentMiddleware, Resource, type SolanaAddress } from "x402-express";
config();

const facilitatorUrl = process.env.FACILITATOR_URL as Resource;
const payTo = process.env.ADDRESS as `0x${string}` | SolanaAddress;

if (!facilitatorUrl || !payTo) {
  console.error("Missing required environment variables");
  process.exit(1);
}
console.log({ payTo });
const app = express();

app.use(
  paymentMiddleware(
    payTo,
    {
      "GET /weather": {
        // USDC amount in dollars
        price: "$0.2",
        // network: "base" // uncomment for Base mainnet
        // network: "solana" // uncomment for Solana mainnet
        network: "polygon",
      },
      "/premium/*": {
        // Define atomic amounts in any EIP-3009 token
        price: {
          amount: "100000",
          asset: {
            address: "0xabc",
            decimals: 18,
            // omit eip712 for Solana
            eip712: {
              name: "WETH",
              version: "1",
            },
          },
        },
        // network: "base" // uncomment for Base mainnet
        // network: "solana" // uncomment for Solana mainnet
        network: "polygon",
      },
    },
    {
      url: facilitatorUrl,
    },
  ),
);

app.get("/weather", (req, res) => {
  res.send({
    report: {
      weather: "sunny",
      temperature: 70,
    },
  });
});

app.get("/premium/content", (req, res) => {
  res.send({
    content: "This is premium content",
  });
});

app.listen(4021, () => {
  const port = 4021;
  const coloredPort = `\x1b[1m\x1b[33m${port}\x1b[0m`; // bold yellow
  const message = `Server listening at http://localhost:${coloredPort}`;
  const visibleMessageLength = `Server listening at http://localhost:${port}`.length;
  const totalWidth = 80; // increase width
  const horizontal = "═".repeat(totalWidth - 2);
  // pad so the right border aligns regardless of color codes
  const padSpaces = Math.max(0, totalWidth - 2 - 1 - visibleMessageLength);

  console.log(
    `\n\x1b[36m╔${horizontal}╗\n║ ${message}${" ".repeat(padSpaces)}║\n╚${horizontal}╝\x1b[0m`,
  );
});
