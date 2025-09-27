import TradingBot from "./components/TradingBot";

export const dynamic = "force-dynamic"; // Prevents Next.js from static prerendering

export default function SwapPage() {
  return <TradingBot />;
}
