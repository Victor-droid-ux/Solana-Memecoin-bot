import { NextResponse } from "next/server";
import axios from "axios";

const JUPITER_API_URL = "https://quote-api.jup.ag/v6/quote";
const JUPITER_API_KEY = process.env.JUPITER_API_KEY; // move your key to .env.local

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const inputMint = searchParams.get("inputMint");
    const outputMint = searchParams.get("outputMint");
    const amount = Number(searchParams.get("amount") || 0);
    const slippageBps = Number(searchParams.get("slippageBps") || 100);

    if (!inputMint || !outputMint || !amount) {
      return NextResponse.json(
        { error: "Missing required query parameters" },
        { status: 400 }
      );
    }

    const response = await axios.get(JUPITER_API_URL, {
      headers: {
        "x-api-key": JUPITER_API_KEY,
        "User-Agent": "axios/1.12.2",
        Accept: "application/json",
      },
      params: {
        inputMint,
        outputMint,
        amount,
        slippageBps,
      },
    });

    return NextResponse.json(response.data);
  } catch (error: any) {
    console.error("Swap API error:", error.response?.data || error.message);

    // Handle TOKEN_NOT_TRADABLE gracefully
    if (
      error.response?.data?.errorCode === "TOKEN_NOT_TRADABLE" ||
      error.response?.status === 400
    ) {
      return NextResponse.json(
        { error: "Token not tradable", details: error.response.data },
        { status: 200 } // still returns 200 so build/runtime is safe
      );
    }

    return NextResponse.json(
      { error: "Failed to fetch swap quote", details: error.message },
      { status: 500 }
    );
  }
}
