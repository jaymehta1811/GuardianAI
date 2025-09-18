'use client';
import { useState, useCallback } from 'react';
import MainLayout from '@/components/layout/main-layout';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { explainCybersecurityThreat } from '@/ai/flows/ai-generated-threat-explanations';
import { Spinner } from '@/components/ui/spinner';

const threats = [
  { id: 'phishing', title: 'Phishing' },
  { id: 'ransomware', title: 'Ransomware' },
  { id: 'identity-theft', title: 'Identity Theft' },
  { id: 'malware', title: 'Malware' },
  { id: 'denial-of-service', title: 'Denial-of-Service (DoS) Attack' },
];

export default function AwarenessHubPage() {
  const [explanations, setExplanations] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  const getExplanation = useCallback(async (threat: string) => {
    if (explanations[threat]) return;

    setLoading((prev) => ({ ...prev, [threat]: true }));
    try {
      const result = await explainCybersecurityThreat({ threat });
      setExplanations((prev) => ({ ...prev, [threat]: result.explanation }));
    } catch (error) {
      console.error('Failed to get explanation:', error);
      setExplanations((prev) => ({ ...prev, [threat]: 'Could not load explanation.' }));
    } finally {
      setLoading((prev) => ({ ...prev, [threat]: false }));
    }
  }, [explanations]);

  return (
    <MainLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">
            Security Awareness Hub
          </h1>
          <p className="text-muted-foreground">
            Learn about common cybersecurity threats from our AI expert.
          </p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Common Cybersecurity Threats</CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {threats.map((threat) => (
                <AccordionItem
                  value={threat.id}
                  key={threat.id}
                  onClick={() => getExplanation(threat.title)}
                >
                  <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                    {threat.title}
                  </AccordionTrigger>
                  <AccordionContent className="prose prose-sm dark:prose-invert max-w-none pt-2">
                    {loading[threat.title] && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Spinner />
                        <span>AI is generating the explanation...</span>
                      </div>
                    )}
                    {explanations[threat.title] && (
                      <p className="text-base text-muted-foreground whitespace-pre-wrap">{explanations[threat.title]}</p>
                    )}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
