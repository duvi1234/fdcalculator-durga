import { InvestmentCalculator } from "@/components/investment-calculator";
import { Logo } from "@/components/icons/logo";

export default function Home() {
  return (
    <div className="flex flex-col items-center min-h-screen p-4 sm:p-6 lg:p-8">
      <header className="w-full max-w-6xl mb-8">
        <div className="flex items-center gap-3">
          <Logo />
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            FundFlow
          </h1>
        </div>
      </header>
      <main className="w-full max-w-6xl">
        <InvestmentCalculator />
      </main>
    </div>
  );
}
