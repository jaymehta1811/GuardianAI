'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  doc,
  setDoc,
} from 'firebase/firestore';
import MainLayout from '@/components/layout/main-layout';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Send, User, Bot, Paperclip, X, Volume2, VolumeX, PlayCircle, Mic } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { detectPhishingAttempt } from '@/ai/flows/detect-phishing-attempts';
import { explainSecurityRisk } from '@/ai/flows/explain-security-risks';
import { getPrivacyAdvice } from '@/ai/flows/get-privacy-advice';
import { textToSpeech } from '@/ai/flows/text-to-speech';
import type { ChatMessage } from '@/types';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

type ChatTool = 'phishing' | 'explainer' | 'privacy';

export default function ChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [tool, setTool] = useState<ChatTool>('phishing');
  const [isLoading, setIsLoading] = useState(false);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageData, setImageData] = useState<string | null>(null);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [activeAudio, setActiveAudio] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);
  const [chatId, setChatId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setChatId(user.uid);
    }
  }, [user]);


  useEffect(() => {
    if (chatId) {
      const q = query(
        collection(db, 'chats', chatId, 'messages'),
        orderBy('createdAt')
      );
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const msgs: ChatMessage[] = [];
        querySnapshot.forEach((doc) => {
          msgs.push({ id: doc.id, ...doc.data() } as ChatMessage);
        });
        setMessages(msgs);
      }, (error) => {
        console.error("Snapshot error:", error);
        toast({
            variant: 'destructive',
            title: "Firestore Error",
            description: "Could not load messages. This could be due to Firestore security rules.",
        })
      });
      return () => unsubscribe();
    }
  }, [chatId, toast]);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      const recognition = recognitionRef.current;
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        setInput(input + finalTranscript + interimTranscript);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        toast({
          variant: 'destructive',
          title: 'Voice Recognition Error',
          description: `An error occurred: ${event.error}`,
        });
        setIsRecording(false);
      };
    }
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast]);


  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setImagePreview(dataUrl);
        setImageData(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setImageData(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  const playAudio = (audioUrl: string) => {
    const audio = new Audio(audioUrl);
    setActiveAudio(audioUrl);
    audio.play();
    audio.onended = () => setActiveAudio(null);
  };


  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user || !chatId) return;

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    }

    const userMessage: Omit<ChatMessage, 'id' | 'createdAt'> & {createdAt: any} = {
      text: input,
      role: 'user' as const,
      createdAt: serverTimestamp(),
      ...(imageData && {imageUrl: imageData}),
    };
    
    setInput('');
    removeImage();
    setIsLoading(true);

    // Ensure the chat document exists
    const chatDocRef = doc(db, 'chats', chatId);
    await setDoc(chatDocRef, { userId: user.uid }, { merge: true });
    
    const messagesRef = collection(chatDocRef, 'messages');
    await addDoc(messagesRef, userMessage);
    
    try {
      let aiResponseText;
      let audioUrl: string | undefined = undefined;
      const image = imageData ? imageData : undefined;

      switch (tool) {
        case 'phishing':
          const phishingResult = await detectPhishingAttempt({ text: input, image });
          aiResponseText = `**Phishing Attempt:** ${phishingResult.isPhishing ? 'Yes' : 'No'}\n**Confidence:** ${(phishingResult.confidence * 100).toFixed(0)}%\n\n**Explanation:**\n${phishingResult.explanation}`;
          break;
        case 'explainer':
          const explainerResult = await explainSecurityRisk({ term: input, image });
          aiResponseText = explainerResult.explanation;
          break;
        case 'privacy':
           const privacyResult = await getPrivacyAdvice({ platform: input, image });
           aiResponseText = privacyResult.advice;
           break;
        default:
            throw new Error('Invalid tool selected');
      }

      if (audioEnabled) {
          try {
              const audioResponse = await textToSpeech(aiResponseText);
              audioUrl = audioResponse.media;
          } catch(error) {
              console.error("TTS Error:", error);
              toast({ variant: 'destructive', title: "Text-to-Speech Error", description: "Failed to generate audio." });
          }
      }
      
      const aiMessage = {
        text: aiResponseText,
        role: 'assistant' as const,
        createdAt: serverTimestamp(),
        ...(audioUrl && { audioUrl }),
      };
      await addDoc(messagesRef, aiMessage);

    } catch (error) {
      console.error("AI Error:", error);
      toast({
        variant: 'destructive',
        title: 'AI Error',
        description: 'The AI failed to respond. Please try again.',
      });
       const errorMessage = {
        text: 'Sorry, I encountered an error. Please try again.',
        role: 'assistant' as const,
        createdAt: serverTimestamp(),
      };
      await addDoc(messagesRef, errorMessage);
    } finally {
        setIsLoading(false);
    }
  };

  const getPlaceholderText = useCallback(() => {
    if (isRecording) return "Listening...";
    switch (tool) {
        case 'phishing': return 'Paste text or upload an image to analyze...';
        case 'explainer': return 'Ask about a security term...';
        case 'privacy': return 'Enter a platform (e.g., Facebook, Google)...';
        default: return 'Type your message...';
    }
  }, [tool, isRecording]);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      toast({
        variant: 'destructive',
        title: 'Voice Recognition Not Supported',
        description: 'Your browser does not support voice-to-text.',
      });
      return;
    }
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setInput('');
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };


  return (
    <MainLayout>
      <div className="flex flex-col h-[calc(100vh-10rem)] max-w-4xl mx-auto">
        <div className="mb-4">
          <h1 className="font-headline text-3xl font-bold tracking-tight">
            Digital Guardian Chat
          </h1>
          <p className="text-muted-foreground">
            Your AI-powered security assistant, now with multimodal support.
          </p>
        </div>
        <Card className="flex-1 flex flex-col">
          <CardContent className="p-0 flex-1 flex flex-col">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${
                    msg.role === 'user' ? 'justify-end' : ''
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <Avatar className="w-8 h-8">
                      <AvatarFallback><Bot size={20} /></AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={`rounded-lg px-4 py-2 max-w-sm md:max-w-md lg:max-w-lg ${
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    {msg.imageUrl && (
                        <Image src={msg.imageUrl} alt="User upload" width={300} height={200} className="rounded-md mb-2" />
                    )}
                    <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                    {msg.audioUrl && (
                        <Button
                        variant="ghost"
                        size="icon"
                        className="mt-2"
                        onClick={() => playAudio(msg.audioUrl!)}
                      >
                        <PlayCircle className={`h-5 w-5 ${activeAudio === msg.audioUrl ? 'text-primary animate-pulse' : ''}`} />
                      </Button>
                    )}
                  </div>
                  {msg.role === 'user' && (
                    <Avatar className="w-8 h-8">
                      <AvatarFallback><User size={20} /></AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
               {isLoading && (
                <div className="flex items-start gap-3">
                   <Avatar className="w-8 h-8">
                      <AvatarFallback><Bot size={20} /></AvatarFallback>
                    </Avatar>
                    <div className="rounded-lg px-4 py-2 bg-muted flex items-center">
                        <Spinner size="sm" />
                    </div>
                </div>
               )}
              <div ref={endOfMessagesRef} />
            </div>
            <div className="p-4 border-t bg-background">
              {imagePreview && (
                <div className="relative w-24 h-24 mb-2">
                  <Image src={imagePreview} alt="Selected image" layout="fill" objectFit="cover" className="rounded-md" />
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                    onClick={removeImage}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <Select value={tool} onValueChange={(value) => setTool(value as ChatTool)}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Select a tool" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="phishing">Phishing Detector</SelectItem>
                    <SelectItem value="explainer">Security Explainer</SelectItem>
                    <SelectItem value="privacy">Privacy Advisor</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={getPlaceholderText()}
                  disabled={isLoading}
                />
                 <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading}
                >
                    <Paperclip className="h-4 w-4" />
                </Button>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    className="hidden"
                    accept="image/*"
                />
                 <Button
                    type="button"
                    size="icon"
                    variant={isRecording ? 'destructive' : 'outline'}
                    onClick={toggleRecording}
                    disabled={isLoading}
                  >
                    <Mic className={`h-4 w-4 ${isRecording ? 'animate-pulse' : ''}`} />
                  </Button>
                <Button
                    type="button"
                    size="icon"
                    variant={audioEnabled ? 'default' : 'outline'}
                    onClick={() => setAudioEnabled(!audioEnabled)}
                >
                    {audioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </Button>
                <Button type="submit" size="icon" disabled={isLoading || (!input.trim() && !imageData)}>
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
