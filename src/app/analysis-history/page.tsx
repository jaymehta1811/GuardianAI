'use client';
import { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import type { AnalysisResult } from '@/types';
import { Trash2, AlertCircle, Shield, AlertTriangle, Info } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

const severityMap: Record<string, { icon: React.ElementType; color: string; variant: 'destructive' | 'secondary' | 'default' | 'outline' }> = {
  Critical: { icon: AlertCircle, color: 'text-red-600', variant: 'destructive' },
  High: { icon: AlertCircle, color: 'text-orange-500', variant: 'destructive' },
  Medium: { icon: AlertTriangle, color: 'text-yellow-500', variant: 'secondary' },
  Low: { icon: Info, color: 'text-blue-500', variant: 'outline' },
  Informational: { icon: Shield, color: 'text-gray-500', variant: 'outline' },
};

export default function AnalysisHistoryPage() {
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const storedHistory = JSON.parse(localStorage.getItem('analysisHistory') || '[]');
    setHistory(storedHistory);
  }, []);
  
  const clearHistory = () => {
      localStorage.removeItem('analysisHistory');
      setHistory([]);
  }

  if (!isClient) {
    return null; // or a loading spinner
  }

  return (
    <MainLayout>
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="flex items-center justify-between">
            <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight">Analysis History</h1>
            <p className="text-muted-foreground">Review past security analyses from the Live Threat Scanner.</p>
            </div>
             <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" disabled={history.length === 0}>
                        <Trash2 className="mr-2" />
                        Clear History
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete all your analysis history.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={clearHistory}>Continue</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>

        <Card>
          <CardContent className="p-0">
            {history.length > 0 ? (
              <Accordion type="single" collapsible className="w-full">
                {history.map((item) => (
                  <AccordionItem value={item.id} key={item.id}>
                    <AccordionTrigger className="px-6 py-4 text-lg font-semibold hover:no-underline">
                      <div className="flex items-center justify-between w-full">
                        <span>Analysis from {new Date(item.timestamp).toLocaleString()}</span>
                        <span className="text-sm font-medium text-muted-foreground">{item.threats.length} threats found</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-6 pb-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-1">
                          <h4 className="font-semibold mb-2">Screenshot</h4>
                          <Image src={item.screenshotDataUrl} alt={`Screenshot from ${new Date(item.timestamp).toLocaleString()}`} width={400} height={225} className="rounded-md border" />
                        </div>
                        <div className="md:col-span-2">
                           <h4 className="font-semibold mb-2">Threats Identified</h4>
                            {item.threats.length > 0 ? (
                                <ul className="space-y-4">
                                {item.threats.map((threat, index) => {
                                    const sev = severityMap[threat.severity] || severityMap['Informational'];
                                    const Icon = sev.icon;
                                    return (
                                    <li key={index} className="border p-4 rounded-md">
                                        <Badge variant={sev.variant} className="flex items-center gap-1.5 whitespace-nowrap w-fit">
                                            <Icon className={`h-3.5 w-3.5 ${sev.color}`} />
                                            {threat.severity}
                                        </Badge>
                                        <p className="mt-2 text-sm font-semibold">{threat.description}</p>
                                        <p className="text-sm text-muted-foreground mt-1"><span className="font-medium text-foreground">Recommendation:</span> {threat.recommendation}</p>
                                    </li>
                                    );
                                })}
                                </ul>
                            ): (
                                <div className="text-center py-8 border rounded-md">
                                    <Shield className="mx-auto h-12 w-12 text-green-500" />
                                    <h3 className="mt-4 text-lg font-medium">No Threats Found</h3>
                                    <p className="mt-1 text-sm text-muted-foreground">This analysis did not find any security threats.</p>
                                </div>
                            )}
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <div className="text-center py-16">
                <h3 className="text-lg font-medium">No History</h3>
                <p className="text-muted-foreground mt-2">
                  You haven&apos;t run any analyses yet. Go to the Live Threat Scanner to get started.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
