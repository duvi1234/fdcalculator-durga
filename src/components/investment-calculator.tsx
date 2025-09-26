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
import { Pie, PieChart, Cell } from "recharts";
import { getAiInsights, getAiSuitability } from "@/lib/actions";
import { formatCurrency } from "@/lib/utils";
import { Wallet, Percent, CalendarDays, Bot } from "lucide-react";

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))"];

export function InvestmentCalculator() {
  const [investment, setInvestment] = useState(50000);
  const [rate, setRate] = useState(7);
  const [years, setYears] = useState(10);

  const [aiSuitability, setAiSuitability] = useState("");
  const [aiInsights, setAiInsights] = useState("");
  const [isPending, startTransition] = useTransition();

  const { totalValue, totalReturns } = useMemo(() => {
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
      { name: "Total Investment", value: investment },
      { name: "Total Returns", value: totalReturns > 0 ? totalReturns : 0 },
    ],
    [investment, totalReturns]
  );

  const handleGetAIInsights = () => {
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
      <div className="space-y-6 lg:space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Investment Parameters</CardTitle>
            <CardDescription>
              Adjust the sliders to match your investment plan.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-2">
              <label className="flex items-center justify-between text-sm font-medium">
                <span className="flex items-center gap-2"><Wallet className="w-4 h-4" />Investment Amount</span>
                <span className="font-bold text-lg">{formatCurrency(investment)}</span>
              </label>
              <Slider
                value={[investment]}
                onValueChange={(v) => setInvestment(v[0])}
                min={1000}
                max={1000000}
                step={1000}
                aria-label="Investment Amount"
              />
            </div>
            <div className="space-y-2">
              <label className="flex items-center justify-between text-sm font-medium">
                <span className="flex items-center gap-2"><Percent className="w-4 h-4" />Annual Interest Rate</span>
                <span className="font-bold text-lg">{rate}%</span>
              </label>
              <Slider
                value={[rate]}
                onValueChange={(v) => setRate(v[0])}
                min={1}
                max={20}
                step={0.5}
                aria-label="Annual Interest Rate"
              />
            </div>
            <div className="space-y-2">
              <label className="flex items-center justify-between text-sm font-medium">
                <span className="flex items-center gap-2"><CalendarDays className="w-4 h-4" />Time Period (Years)</span>
                <span className="font-bold text-lg">{years} years</span>
              </label>
              <Slider
                value={[years]}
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
              <p className="text-2xl font-bold">{formatCurrency(investment)}</p>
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
                  content={<ChartTooltipContent hideLabel />}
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
            <Button onClick={handleGetAIInsights} disabled={isPending} className="w-full">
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
