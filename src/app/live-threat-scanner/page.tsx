'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Spinner } from '@/components/ui/spinner';
import { useToast } from '@/hooks/use-toast';
import { ScreenShare, AlertCircle, Shield, AlertTriangle, Info, ScreenShareOff } from 'lucide-react';
import { analyzeScreenForThreats, type AnalyzeScreenForThreatsOutput } from '@/ai/flows/analyze-screen-for-threats';
import type { AnalysisResult } from '@/types';

const severityMap: Record<string, { icon: React.ElementType; color: string; variant: 'destructive' | 'secondary' | 'default' | 'outline' }> = {
  Critical: { icon: AlertCircle, color: 'text-red-600', variant: 'destructive' },
  High: { icon: AlertCircle, color: 'text-orange-500', variant: 'destructive' },
  Medium: { icon: AlertTriangle, color: 'text-yellow-500', variant: 'secondary' },
  Low: { icon: Info, color: 'text-blue-500', variant: 'outline' },
  Informational: { icon: Shield, color: 'text-gray-500', variant: 'outline' },
};


export default function LiveThreatScannerPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalyzeScreenForThreatsOutput | null>(null);
  const [hasScreenPermission, setHasScreenPermission] = useState<boolean | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const { toast } = useToast();

  const stopScreenShare = useCallback(() => {
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    setIsSharing(false);
    if(videoRef.current) {
        videoRef.current.srcObject = null;
    }
  }, []);

  const startScreenShare = useCallback(async () => {
    if (isSharing) return;
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      stream.getTracks()[0].onended = () => stopScreenShare();
      setHasScreenPermission(true);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsSharing(true);
      }
    } catch (error) {
      console.error('Error accessing screen:', error);
      setHasScreenPermission(false);
      setIsSharing(false);
      toast({
        variant: 'destructive',
        title: 'Screen Share Access Denied',
        description: 'Please enable screen sharing permissions in your browser to use this feature.',
      });
    }
  }, [isSharing, toast, stopScreenShare]);

  useEffect(() => {
    return () => {
      stopScreenShare();
    };
  }, [stopScreenShare]);

  const captureAndAnalyze = useCallback(async () => {
    if (!videoRef.current || !isSharing) {
        toast({ title: "Screen sharing is off", description: "Please start screen sharing to perform an analysis."});
        return;
    };

    setIsLoading(true);
    setAnalysisResult(null);

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) {
        toast({ variant: 'destructive', title: "Error", description: "Could not capture screen."});
        setIsLoading(false);
        return;
    }
    context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const imageDataUri = canvas.toDataURL('image/jpeg');

    try {
      const result = await analyzeScreenForThreats({ imageDataUri });
      setAnalysisResult(result);
      
      const newAnalysis: AnalysisResult = {
        id: `analysis-${Date.now()}`,
        timestamp: Date.now(),
        screenshotDataUrl: imageDataUri,
        threats: result.threats,
      };

      const history = JSON.parse(localStorage.getItem('analysisHistory') || '[]');
      history.unshift(newAnalysis);
      localStorage.setItem('analysisHistory', JSON.stringify(history.slice(0, 20))); // Limit history size


    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'The AI could not analyze the screen. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [isSharing, toast]);

  return (
    <MainLayout>
      <div className="space-y-6 max-w-6xl mx-auto">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Live Threat Scanner</h1>
          <p className="text-muted-foreground">
            Share your screen to analyze it for security threats in real-time.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Screen Share</CardTitle>
            <CardDescription>Share the screen you want to analyze.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-video bg-muted rounded-md overflow-hidden flex items-center justify-center">
              <video ref={videoRef} className={`w-full h-full object-contain ${isSharing ? '' : 'hidden'}`} autoPlay muted playsInline />
              {!isSharing && (
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <ScreenShareOff size={48} />
                      <p>Screen sharing is off</p>
                  </div>
              )}
              {hasScreenPermission === false && (
                <Alert variant="destructive" className="absolute bottom-4 left-4 max-w-sm">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Screen Share Access Required</AlertTitle>
                  <AlertDescription>
                    Please allow screen sharing access in your browser to use this feature.
                  </AlertDescription>
                </Alert>
              )}
            </div>
            <div className="flex justify-center gap-4 mt-4">
               <Button onClick={isSharing ? stopScreenShare : startScreenShare} variant="outline" >
                {isSharing ? <ScreenShareOff className="mr-2" /> : <ScreenShare className="mr-2" />}
                {isSharing ? 'Stop Sharing' : 'Start Sharing'}
              </Button>
              <Button onClick={captureAndAnalyze} disabled={isLoading || !isSharing}>
                {isLoading ? <Spinner className="mr-2" /> : <ScreenShare className="mr-2" />}
                Analyze Screen
              </Button>
            </div>
          </CardContent>
        </Card>

        {isLoading && (
          <div className="text-center p-8">
            <Spinner size="lg" />
            <p className="mt-4 text-muted-foreground">AI is analyzing your screen...</p>
          </div>
        )}

        {analysisResult && (
          <Card>
            <CardHeader>
              <CardTitle>Analysis Results</CardTitle>
              <CardDescription>
                Found {analysisResult.threats.length} potential threats.
              </CardDescription>
            </CardHeader>
            <CardContent>
                {analysisResult.threats.length > 0 ? (
                    <Table>
                        <TableHeader>
                        <TableRow>
                            <TableHead>Severity</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead>Recommendation</TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {analysisResult.threats.map((threat, index) => {
                            const sev = severityMap[threat.severity] || severityMap['Informational'];
                            const Icon = sev.icon;
                            return (
                            <TableRow key={index}>
                                <TableCell>
                                <Badge variant={sev.variant} className="flex items-center gap-1.5 whitespace-nowrap">
                                    <Icon className={`h-3.5 w-3.5 ${sev.color}`} />
                                    {threat.severity}
                                </Badge>
                                </TableCell>
                                <TableCell>{threat.description}</TableCell>
                                <TableCell>{threat.recommendation}</TableCell>
                            </TableRow>
                            )
                        })}
                        </TableBody>
                    </Table>
                ) : (
                    <div className="text-center py-8">
                        <Shield className="mx-auto h-12 w-12 text-green-500" />
                        <h3 className="mt-4 text-lg font-medium">No Threats Found</h3>
                        <p className="mt-1 text-sm text-muted-foreground">The AI did not find any immediate security threats on the screen.</p>
                    </div>
                )}
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
}
