'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Pie, PieChart } from 'recharts';

const chartData = [
  { metric: 'score', value: 82, fill: 'var(--color-score)' },
  { metric: 'remainder', value: 18, fill: 'var(--color-remainder)' },
];

const chartConfig = {
  score: {
    label: 'Score',
    color: 'hsl(var(--primary))',
  },
  remainder: {
    label: 'Remainder',
    color: 'hsl(var(--muted))',
  },
};

export function SecurityScore() {
  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <CardTitle className="font-headline">Security Score</CardTitle>
        <CardDescription>
          Your score based on security habits.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex items-center justify-center">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square w-full max-w-[250px]"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="metric"
              innerRadius={80}
              strokeWidth={5}
              cornerRadius={50}
            >
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center justify-center gap-2 font-medium leading-none">
          <span className="font-headline text-5xl font-bold text-primary">82</span>
          <span className="text-muted-foreground">/ 100</span>
        </div>
        <div className="leading-none text-muted-foreground">
          You have a strong security posture.
        </div>
      </CardFooter>
    </Card>
  );
}
