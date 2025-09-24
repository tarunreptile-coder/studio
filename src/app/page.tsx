"use client";

import { useState, useEffect, useTransition } from "react";
import { Search, FileText, Loader2, BrainCircuit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { searchRag, type RagResponse } from "@/app/actions";
import { getOrCreateSessionId } from "@/lib/session";
import { MarkdownRenderer } from "@/components/markdown-renderer";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [results, setResults] = useState<RagResponse | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  useEffect(() => {
    setSessionId(getOrCreateSessionId());
  }, []);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!searchQuery.trim() || !sessionId) {
      return;
    }

    setResults(null);

    startTransition(async () => {
      try {
        const data = await searchRag(searchQuery, sessionId);
        setResults(data);
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          title: "Search Failed",
          description: error instanceof Error ? error.message : "An unknown error occurred.",
        });
        setResults(null);
      }
    });
  };

  return (
    <div className="flex flex-col items-center min-h-screen bg-background text-foreground p-4 sm:p-6 md:p-8">
      <main className="w-full max-w-4xl">
        <header className="text-center my-8 md:my-12">
          <h1 className="font-headline text-5xl md:text-6xl font-bold text-primary">
            JurisMind
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Your AI-Powered Legal Research Assistant
          </p>
        </header>

        <Card className="mb-8 shadow-lg sticky top-4 z-10 bg-background/80 backdrop-blur-sm">
          <CardContent className="p-4 sm:p-6">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
              <Input
                type="search"
                placeholder="Search downloaded content..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="text-base flex-grow"
                aria-label="Search query"
              />
              <Button type="submit" disabled={isPending || !searchQuery.trim()} className="w-full sm:w-auto">
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    Search
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-8">
          {isPending && <SearchResultsSkeleton />}
          
          {results && (
            <div className="animate-in fade-in duration-500 space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 font-headline">
                    <BrainCircuit className="text-primary"/>
                    AI Generated Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-foreground/90">
                  <MarkdownRenderer content={results.generatedText} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="font-headline">Sources</CardTitle>
                  <CardDescription>Documents referenced in the summary.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {results.sources.map((source, index) => (
                      <div key={index} className="p-4 border rounded-lg bg-secondary/30 hover:bg-secondary/60 transition-colors">
                        <div className="flex items-start gap-4">
                          <FileText className="h-5 w-5 mt-1 text-accent flex-shrink-0" />
                          <div className="flex-grow overflow-hidden">
                            <p className="font-mono text-sm text-muted-foreground truncate">
                              {source.metadata['x-amz-bedrock-kb-source-uri'] || 'Unknown source'}
                            </p>
                            <a 
                              href={source.link} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="text-sm font-medium text-primary hover:underline"
                            >
                              View Document
                            </a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          
          {!isPending && !results && (
             <Card className="text-center p-10 border-dashed">
              <CardContent className="flex flex-col items-center justify-center">
                <BrainCircuit className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">Start Your Research</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Enter a query above to search through the legal knowledge base.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <footer className="w-full max-w-4xl text-center py-6 mt-auto">
        <p className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} JurisMind. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

const SearchResultsSkeleton = () => (
  <div className="space-y-8">
    <Card>
      <CardHeader>
        <Skeleton className="h-8 w-1/3" />
      </CardHeader>
      <CardContent className="space-y-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </CardContent>
    </Card>
    <Card>
      <CardHeader>
        <Skeleton className="h-8 w-1/4" />
        <Skeleton className="h-4 w-1/2" />
      </CardHeader>
      <CardContent className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="p-4 border rounded-lg">
            <div className="flex items-start gap-4">
              <Skeleton className="h-6 w-6 rounded-full" />
              <div className="space-y-2 flex-grow">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/4" />
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  </div>
);
