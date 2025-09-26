"use client";

import { useState, useMemo, useTransition } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Input } from "@/components/ui/input";
import { Pie, PieChart, Cell } from "recharts";
import { getAiInsights, getAiSuitability } from "@/lib/actions";
import { formatCurrency } from "@/lib/utils";
import { Wallet, Percent, CalendarDays, Bot } from "lucide-react";

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))"];

export function InvestmentCalculator() {
  const [investment, setInvestment] = useState<number | undefined>(undefined);
  const [rate, setRate] = useState<number | undefined>(undefined);
  const [years, setYears] = useState<number | undefined>(undefined);

  const [aiSuitability, setAiSuitability] = useState("");
  const [aiInsights, setAiInsights] = useState("");
  const [isPending, startTransition] = useTransition();

  const { totalValue, totalReturns } = useMemo(() => {
    if (investment === undefined || rate === undefined || years === undefined) {
      return { totalValue: 0, totalReturns: 0 };
    }
    const principal = investment;
    const annualRate = rate / 100;
    const total = principal * Math.pow(1 + annualRate, years);
    const returns = total - principal;
    return {
      totalValue: total,
      totalReturns: returns,
    };
  }, [investment, rate, years]);

  const chartData = useMemo(
    () => [
      { name: "Total Investment", value: investment || 0 },
      { name: "Total Returns", value: totalReturns > 0 ? totalReturns : 0 },
    ],
    [investment, totalReturns]
  );
  
  const handleGetAIInsights = () => {
    if (investment === undefined || rate === undefined || years === undefined) return;
    startTransition(async () => {
      setAiSuitability("");
      setAiInsights("");
      const input = {
        investmentAmount: investment,
        interestRate: rate,
        timePeriod: years,
      };
      const [suitabilityResult, insightsResult] = await Promise.all([
        getAiSuitability(input),
        getAiInsights(input),
      ]);
      setAiSuitability(suitabilityResult);
      setAiInsights(insightsResult);
    });
  };

  const handleInputChange = (setter: (value: number | undefined) => void, min: number, max: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === "") {
        setter(undefined);
        return;
    }
    let numValue = Number(value);
    if (numValue > max) numValue = max;
    setter(numValue);
  };
  
  const handleInputBlur = (setter: (value: number) => void, min: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = Number(e.target.value);
    if (value < min) {
      setter(min);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
      <div className="space-y-6 lg:space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Investment Parameters</CardTitle>
            <CardDescription>
              Adjust the sliders or enter values to match your investment plan.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm font-medium">
                <label htmlFor="investment-amount" className="flex items-center gap-2"><Wallet className="w-4 h-4" />Investment Amount</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-sm">$</span>
                  <Input
                    id="investment-amount"
                    type="number"
                    value={investment ?? ''}
                    placeholder="50000"
                    onChange={handleInputChange(setInvestment, 1000, 1000000)}
                    onBlur={handleInputBlur(setInvestment, 1000)}
                    className="w-36 pl-6 pr-2 text-right font-bold text-lg"
                    min={1000}
                    max={1000000}
                  />
                </div>
              </div>
              <Slider
                value={[investment ?? 0]}
                onValueChange={(v) => setInvestment(v[0])}
                min={1000}
                max={1000000}
                step={1000}
                aria-label="Investment Amount"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm font-medium">
                <label htmlFor="interest-rate" className="flex items-center gap-2"><Percent className="w-4 h-4" />Annual Interest Rate</label>
                 <div className="relative">
                  <Input
                    id="interest-rate"
                    type="number"
                    value={rate ?? ''}
                    placeholder="7"
                    onChange={handleInputChange(setRate, 1, 20)}
                    onBlur={handleInputBlur(setRate, 1)}
                    className="w-24 pr-6 text-right font-bold text-lg"
                    min={1}
                    max={20}
                    step={0.5}
                  />
                   <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-sm">%</span>
                </div>
              </div>
              <Slider
                value={[rate ?? 0]}
                onValueChange={(v) => setRate(v[0])}
                min={1}
                max={20}
                step={0.5}
                aria-label="Annual Interest Rate"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm font-medium">
                <label htmlFor="time-period" className="flex items-center gap-2"><CalendarDays className="w-4 h-4" />Time Period (Years)</label>
                <div className="relative">
                  <Input
                    id="time-period"
                    type="number"
                    value={years ?? ''}
                    placeholder="10"
                    onChange={handleInputChange(setYears, 1, 50)}
                    onBlur={handleInputBlur(setYears, 1)}
                    className="w-24 pr-2 text-right font-bold text-lg"
                    min={1}
                    max={50}
                  />
                </div>
              </div>
              <Slider
                value={[years ?? 0]}
                onValueChange={(v) => setYears(v[0])}
                min={1}
                max={50}
                step={1}
                aria-label="Time Period in Years"
              />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Projected Growth</CardTitle>
            <CardDescription>
              Based on your inputs, here is the estimated growth.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-sm text-muted-foreground">Invested Amount</p>
              <p className="text-2xl font-bold">{formatCurrency(investment || 0)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Est. Returns</p>
              <p className="text-2xl font-bold">{formatCurrency(totalReturns)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Value</p>
              <p className="text-2xl font-bold">{formatCurrency(totalValue)}</p>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="space-y-6 lg:space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Investment Breakdown</CardTitle>
            <CardDescription>
              Visual representation of your initial investment vs. returns.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="mx-auto aspect-square h-[250px]">
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent 
                    hideLabel 
                    formatter={(value, name) => [formatCurrency(value as number), name]}
                  />}
                />
                <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={60} strokeWidth={5}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="flex justify-center gap-6 mt-4 text-sm">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[0]}} />
                    <span>Total Investment</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[1]}} />
                    <span>Total Returns</span>
                </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>FundFlow AI Assistant</CardTitle>
            <CardDescription>
              Get personalized insights on your investment plan.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={handleGetAIInsights} 
              disabled={isPending || investment === undefined || rate === undefined || years === undefined} 
              className="w-full"
            >
              <Bot className="mr-2 h-4 w-4" />
              {isPending ? "Analyzing..." : "Get AI Insights"}
            </Button>
            
            {(isPending || aiSuitability || aiInsights) && (
              <Accordion type="multiple" className="w-full mt-4" defaultValue={['suitability', 'insights']}>
                {isPending ? (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-20 w-full" />
                    </div>
                    <div className="space-y-2">
                      <Skeleton className="h-10 w-full" />
                       <Skeleton className="h-20 w-full" />
                    </div>
                  </div>
                ) : (
                  <>
                    {aiSuitability && (
                      <AccordionItem value="suitability">
                        <AccordionTrigger>Investment Suitability</AccordionTrigger>
                        <AccordionContent>
                          <div className="whitespace-pre-wrap">{aiSuitability}</div>
                        </AccordionContent>
                      </AccordionItem>
                    )}
                    {aiInsights && (
                      <AccordionItem value="insights">
                        <AccordionTrigger>Insights & Strategies</AccordionTrigger>
                        <AccordionContent>
                          <div className="whitespace-pre-wrap">{aiInsights}</div>
                        </AccordionContent>
                      </AccordionItem>
                    )}
                  </>
                )}
              </Accordion>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
