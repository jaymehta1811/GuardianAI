'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { generatePassword } from '@/ai/flows/generate-password';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Spinner } from '@/components/ui/spinner';
import { Copy, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const passwordFormSchema = z.object({
  length: z.number().min(8).max(128),
  includeNumbers: z.boolean(),
  includeSymbols: z.boolean(),
});

type PasswordFormData = z.infer<typeof passwordFormSchema>;

type PasswordResult = {
  password?: string;
  explanation?: string;
};

export default function PasswordGeneratorPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PasswordResult | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const { toast } = useToast();

  const form = useForm<PasswordFormData>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: {
      length: 16,
      includeNumbers: true,
      includeSymbols: true,
    },
  });

  const length = form.watch('length');

  const handleGeneratePassword = async (values: PasswordFormData) => {
    setIsLoading(true);
    setResult(null);
    try {
      const response = await generatePassword(values);
      setResult(response);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate password. Please try again.',
      });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleCopy = () => {
    if (result?.password) {
      navigator.clipboard.writeText(result.password);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
      toast({ title: "Password copied to clipboard!" });
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6 max-w-2xl mx-auto">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">
            Password Generator
          </h1>
          <p className="text-muted-foreground">
            Create strong, unique passwords with AI assistance.
          </p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Password Options</CardTitle>
          </CardHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleGeneratePassword)}>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="length"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex justify-between items-center">
                        <FormLabel>Password Length</FormLabel>
                        <span className="font-mono text-lg font-semibold">{length}</span>
                      </div>
                      <FormControl>
                         <Slider
                           min={8}
                           max={128}
                           step={1}
                           value={[field.value]}
                           onValueChange={(vals) => field.onChange(vals[0])}
                         />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="includeNumbers"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                        <Label htmlFor="include-numbers">Include Numbers</Label>
                        <FormControl>
                          <Switch
                            id="include-numbers"
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="includeSymbols"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                        <Label htmlFor="include-symbols">Include Symbols</Label>
                        <FormControl>
                          <Switch
                            id="include-symbols"
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading && <Spinner className="mr-2 h-4 w-4" />}
                  Generate Password
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>

        {isLoading && (
          <div className="text-center p-8">
            <Spinner size="lg" />
            <p className="mt-4 text-muted-foreground">AI is generating your password...</p>
          </div>
        )}

        {result && (
          <Card>
            <CardHeader>
              <CardTitle>Generated Password</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Input readOnly value={result.password} className="pr-10 font-code text-lg" />
                <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" onClick={handleCopy}>
                  {isCopied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Why this password is strong:</h3>
                <p className="text-sm text-muted-foreground">{result.explanation}</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
}
