"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LogOut, Send, Youtube } from "lucide-react";

import { askQuestionAboutTranscript } from "@/actions/ai";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { AppLogo } from "@/components/icons";
import { useToast } from "@/hooks/use-toast";

const urlSchema = z.object({
  url: z.string().url({ message: "Please enter a valid YouTube URL." }),
});

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
  isLoading?: boolean;
};

const MOCK_TRANSCRIPT = `YouTube is a global online video sharing and social media platform headquartered in San Bruno, California. It was launched on February 14, 2005, by Steve Chen, Chad Hurley, and Jawed Karim. It is currently owned by Google, and is the second most visited website, after Google Search. YouTube has more than 2.5 billion monthly users who collectively watch more than one billion hours of videos each day. The platform allows users to upload, view, rate, share, add to playlists, report, comment on videos, and subscribe to other users. As of May 2019, videos were being uploaded at a rate of more than 500 hours of content per minute.`;

export default function TubeInsightsClient() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [extractionProgress, setExtractionProgress] = useState(0);
  const [extractionLogs, setExtractionLogs] = useState<string[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof urlSchema>>({
    resolver: zodResolver(urlSchema),
    defaultValues: {
      url: "",
    },
  });

  const handleLogin = () => setIsAuthenticated(true);
  const handleLogout = () => {
    setIsAuthenticated(false);
    setIsComplete(false);
    setIsExtracting(false);
    setExtractionProgress(0);
    setExtractionLogs([]);
    setMessages([]);
    form.reset();
  };

  const handleExtract = async (values: z.infer<typeof urlSchema>) => {
    const { url } = values;
    setIsExtracting(true);
    setIsComplete(false);
    setExtractionProgress(0);
    setExtractionLogs(["Verifying YouTube URL..."]);
    setMessages([]); // Clear previous messages

    try {
      // Simulate URL verification and type detection
      await new Promise((resolve) => setTimeout(resolve, 1500));
      let videoUrls: string[] = [];
      let urlType = "video"; // Assume video by default

      if (url.includes("playlist?list=")) {
        urlType = "playlist";
        setExtractionLogs((logs) => [
          ...logs,
          "URL verified. It is a playlist.",
        ]);
        setExtractionProgress(10);
        // Simulate fetching video links from a playlist
        await new Promise((resolve) => setTimeout(resolve, 2000));
        // Mock video URLs for demonstration
        videoUrls = Array.from(
          { length: 20 },
          (_, i) => `https://www.youtube.com/watch?v=mockid${i}&list=mocklist`
        );
        setExtractionLogs((logs) => [
          ...logs,
          `Found ${videoUrls.length} videos in the playlist.`,
        ]);
        setExtractionProgress(20);
      } else if (url.includes("/channel/")) {
        urlType = "channel";
        setExtractionLogs((logs) => [
          ...logs,
          "URL verified. It is a channel.",
        ]);
        setExtractionProgress(10);
        // Simulate fetching video links from a channel
        await new Promise((resolve) => setTimeout(resolve, 2000));
        // Mock video URLs for demonstration
        videoUrls = Array.from(
          { length: 30 },
          (_, i) =>
            `https://www.youtube.com/watch?v=mockid${i}&channel=mockchannel`
        );
        setExtractionLogs((logs) => [
          ...logs,
          `Found ${videoUrls.length} videos in the channel.`,
        ]);
        setExtractionProgress(20);
      } else if (url.includes("watch?v=")) {
        urlType = "video";
        setExtractionLogs((logs) => [
          ...logs,
          "URL verified. It is a single video.",
        ]);
        setExtractionProgress(10);
        videoUrls = [url];
      } else {
        throw new Error("Invalid YouTube URL type.");
      }

      if (videoUrls.length === 0) {
        setExtractionLogs((logs) => [...logs, "No videos found."]);
        setExtractionProgress(100);
        setIsExtracting(false);
        setIsComplete(false);
        return;
      }

      setExtractionLogs((logs) => [
        ...logs,
        "Starting transcript extraction...",
      ]);
      setExtractionProgress(30);

      const totalVideos = videoUrls.length;
      let extractedCount = 0;

      for (const videoUrl of videoUrls) {
        // Simulate transcript extraction for each video
        await new Promise((resolve) => setTimeout(resolve, 500)); // Simulate network request time
        extractedCount++;
        const progress = 30 + (extractedCount / totalVideos) * 70; // Progress from 30% to 100%
        setExtractionProgress(progress);
        setExtractionLogs((logs) => [
          ...logs,
          `Extracting transcript for video ${extractedCount}/${totalVideos}: ${videoUrl}`,
        ]);
      }

      await new Promise((resolve) => setTimeout(resolve, 1000)); // Finalizing step
      setExtractionProgress(100);
      setExtractionLogs((logs) => [
        ...logs,
        `✅ Extraction complete! Transcripts for ${totalVideos} videos stored.`,
      ]);
      setIsExtracting(false);
      setIsComplete(true);
      setMessages([
        {
          id: "1",
          role: "assistant",
          text: `I've processed the transcripts for ${totalVideos} videos. Feel free to ask me anything about them!`,
        },
      ]);
    } catch (error: any) {
      console.error("Extraction error:", error);
      setExtractionLogs((logs) => [
        ...logs,
        `❌ Extraction failed: ${error.message}`,
      ]);
      setExtractionProgress(0); // Reset progress on failure
      setIsExtracting(false);
      setIsComplete(false);
      toast({
        variant: "destructive",
        title: "Extraction Error",
        description:
          error.message || "An unexpected error occurred during extraction.",
      });
    }
  };

  const handleSendMessage = async (data: { message: string }) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      text: data.message,
    };
    setMessages((prev) => [...prev, userMessage]);

    const loadingMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      text: "Thinking...",
      isLoading: true,
    };
    setMessages((prev) => [...prev, loadingMessage]);

    try {
      const result = await askQuestionAboutTranscript({
        question: data.message,
        transcript: MOCK_TRANSCRIPT,
      });
      const assistantMessage: Message = {
        id: (Date.now() + 2).toString(),
        role: "assistant",
        text: result.answer,
      };
      setMessages((prev) => [
        ...prev.filter((m) => !m.isLoading),
        assistantMessage,
      ]);
    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        id: (Date.now() + 2).toString(),
        role: "assistant",
        text: "Sorry, I encountered an error. Please try again.",
      };
      setMessages((prev) => [
        ...prev.filter((m) => !m.isLoading),
        errorMessage,
      ]);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Could not get a response from the AI.",
      });
    }
  };

  const handleDownload = () => {
    const blob = new Blob([MOCK_TRANSCRIPT], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "transcripts.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({
      title: "Download Started",
      description: "Your transcript download has started.",
    });
  };

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <AppLogo className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">Tube Insights</h1>
        </div>
        <Button variant="ghost" size="icon" onClick={handleLogout}>
          <LogOut className="h-5 w-5" />
          <span className="sr-only">Logout</span>
        </Button>
      </header>
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="grid gap-8 lg:grid-cols-2 max-w-7xl mx-auto">
          <div className="flex flex-col gap-8">
            <UrlInputForm
              form={form}
              onSubmit={handleExtract}
              isExtracting={isExtracting}
              isComplete={isComplete}
            />
            {(isExtracting || isComplete || extractionLogs.length > 0) && (
              <ExtractionStatus
                progress={extractionProgress}
                logs={extractionLogs}
              />
            )}
          </div>
          <div className="flex flex-col">
            <QaSection
              messages={messages}
              onSendMessage={handleSendMessage}
              onDownload={handleDownload}
              isComplete={isComplete}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <AppLogo className="h-16 w-16 text-primary" />
          </div>
          <CardTitle className="text-3xl font-bold">Tube Insights</CardTitle>
          <CardDescription className="text-muted-foreground">
            Unlock the knowledge within YouTube videos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-center text-sm text-muted-foreground mb-6">
            Paste a YouTube video, playlist, or channel URL to extract
            transcripts and start asking questions.
          </p>
          <Button onClick={onLogin} className="w-full" size="lg">
            Sign In &amp; Get Started
          </Button>
        </CardContent>
        <CardFooter className="text-center text-xs text-muted-foreground justify-center">
          <p>Authentication is simulated for demonstration.</p>
        </CardFooter>
      </Card>
    </div>
  );
}

function UrlInputForm({
  form,
  onSubmit,
  isExtracting,
  isComplete,
}: {
  form: any;
  onSubmit: (values: z.infer<typeof urlSchema>) => void | Promise<void>;
  isExtracting: boolean;
  isComplete: boolean;
}) {
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Extract Transcripts</CardTitle>
        <CardDescription>
          Enter a YouTube video, playlist, or channel URL.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="sr-only">YouTube URL</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Youtube className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        placeholder="https://www.youtube.com/watch?v=..."
                        {...field}
                        className="pl-10"
                        disabled={isExtracting || isComplete}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              className="w-full"
              disabled={isExtracting || isComplete}
            >
              {isExtracting
                ? "Extracting..."
                : isComplete
                ? "Extraction Complete"
                : "Extract"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

function ExtractionStatus({
  progress,
  logs,
}: {
  progress: number;
  logs: string[];
}) {
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector(
        "[data-radix-scroll-area-viewport]"
      );
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [logs]);

  return (
    <Card className="shadow-lg flex-1">
      <CardHeader>
        <CardTitle>Extraction Progress</CardTitle>
        <CardDescription>Follow the progress in real-time.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Progress value={progress} className="w-full" />
        <ScrollArea
          className="h-64 w-full rounded-md border p-4"
          ref={scrollAreaRef}
        >
          <div className="text-sm font-mono flex flex-col gap-2">
            {logs.map((log, index) => (
              <p key={index} className="whitespace-pre-wrap">
                <span className="text-muted-foreground mr-2">{`[${new Date().toLocaleTimeString()}]`}</span>
                {log}
              </p>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function QaSection({
  messages,
  onSendMessage,
  onDownload,
  isComplete,
}: {
  messages: Message[];
  onSendMessage: (data: { message: string }) => void;
  onDownload: () => void;
  isComplete: boolean;
}) {
  const form = useForm({
    resolver: zodResolver(z.object({ message: z.string().min(1) })),
    defaultValues: { message: "" },
  });

  const scrollAreaRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector(
        "[data-radix-scroll-area-viewport]"
      );
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages]);

  const onSubmit = (data: { message: string }) => {
    onSendMessage(data);
    form.reset();
  };

  const isSending = form.formState.isSubmitting;

  return (
    <Card className="shadow-lg h-full flex flex-col">
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle>Ask Questions</CardTitle>
          <CardDescription>
            Chat with the AI about the transcripts.
          </CardDescription>
        </div>
        <Button onClick={onDownload} disabled={!isComplete} variant="outline">
          Download
        </Button>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden">
        <ScrollArea className="flex-1 pr-4" ref={scrollAreaRef}>
          <div className="space-y-4">
            {!isComplete ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <p>Complete extraction to start chatting.</p>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start gap-3 ${
                    message.role === "user" ? "justify-end" : ""
                  }`}
                >
                  {message.role === "assistant" && (
                    <AppLogo className="h-8 w-8 text-primary flex-shrink-0" />
                  )}
                  <div
                    className={`rounded-lg px-4 py-2 max-w-[80%] ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary"
                    }`}
                  >
                    {message.isLoading ? (
                      <div className="flex items-center space-x-2">
                        <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                        <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce"></div>
                      </div>
                    ) : (
                      <p className="text-sm">{message.text}</p>
                    )}
                  </div>
                  {message.role === "user" && (
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center font-bold">
                      U
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </ScrollArea>
        <div className="mt-auto border-t pt-4">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="flex items-center gap-2"
            >
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormControl>
                      <Textarea
                        placeholder="Ask about the video content..."
                        {...field}
                        className="pr-16"
                        disabled={!isComplete || isSending}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            form.handleSubmit(onSubmit)();
                          }
                        }}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                size="icon"
                className="h-10 w-10 shrink-0 bg-accent hover:bg-accent/90"
                disabled={!isComplete || isSending}
              >
                <Send className="h-5 w-5" />
                <span className="sr-only">Send</span>
              </Button>
            </form>
          </Form>
        </div>
      </CardContent>
    </Card>
  );
}
