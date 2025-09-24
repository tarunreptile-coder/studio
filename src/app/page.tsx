"use client";

import { useState, useEffect, useTransition } from "react";
import { Search, FileText, Loader2, BrainCircuit, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { searchRag, type RagResponse } from "@/app/actions";
import { getOrCreateSessionId } from "@/lib/session";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import Image from "next/image";
import { Journal, journals } from "@/lib/journals";

const AppHeader = ({ onSearchClick }: { onSearchClick: () => void }) => (
  <header className="bg-primary text-primary-foreground">
    <div className="container mx-auto px-4">
      <div className="flex justify-between items-center h-16">
        <div className="text-2xl font-bold">
          the
          <span className="font-normal">bmj</span>
        </div>
        <nav className="hidden md:flex items-center space-x-6 text-sm">
          <a href="#" className="hover:underline">Publications</a>
          <button onClick={onSearchClick} className="hover:underline">Search</button>
          <a href="#" className="hover:underline">FAQs</a>
          <a href="#" className="hover:underline">Contact Us</a>
          <a href="#" className="hover:underline">Login</a>
        </nav>
        <div className="md:hidden">
            <Button variant="ghost" size="icon" onClick={onSearchClick}>
                <Search />
            </Button>
        </div>
      </div>
    </div>
  </header>
);

const SearchDrawer = ({
  isOpen,
  onClose,
  searchQuery,
  setSearchQuery,
  handleSearch,
  isPending,
}: {
  isOpen: boolean;
  onClose: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  handleSearch: (e: React.FormEvent<HTMLFormElement>) => void;
  isPending: boolean;
}) => (
  <Sheet open={isOpen} onOpenChange={onClose}>
    <SheetContent side="left" className="bg-[#1a1a1a] text-white p-0 border-none w-[350px] sm:w-[400px]">
      <div className="flex flex-col h-full">
        <header className="bg-primary p-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Search</h2>
          <Button variant="ghost" size="icon" onClick={onClose} className="text-white hover:bg-white/10">
            <X className="h-5 w-5" />
          </Button>
        </header>
        <div className="p-6 flex-grow">
          <form onSubmit={handleSearch} className="flex flex-col gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="search"
                placeholder="Search downloaded content"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-gray-700 border-gray-600 text-white rounded-md pl-10 h-12"
                aria-label="Search query"
              />
            </div>
            <Button type="submit" disabled={isPending || !searchQuery.trim()} className="w-full justify-center bg-gray-600 hover:bg-gray-500 text-white font-semibold h-10">
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Searching...
                </>
              ) : (
                "Search"
              )}
            </Button>
          </form>
        </div>
      </div>
    </SheetContent>
  </Sheet>
);

const JournalCard = ({ journal }: { journal: Journal }) => (
  <div className="text-center">
    <div className="bg-white p-2 shadow-lg rounded-md mb-4 hover:shadow-xl transition-shadow">
      <Image
        src={journal.imageUrl}
        alt={journal.title}
        width={600}
        height={800}
        className="w-full h-auto object-cover"
        data-ai-hint={journal.imageHint}
      />
    </div>
    <p className="text-sm text-gray-600">{journal.date}</p>
  </div>
);

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [results, setResults] = useState<RagResponse | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isSearchDrawerOpen, setSearchDrawerOpen] = useState(false);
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
    setSearchDrawerOpen(false); // Close drawer on search submit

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

  const mainJournal = journals[0];
  const otherJournals = journals.slice(1);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader onSearchClick={() => setSearchDrawerOpen(true)} />
      <SearchDrawer
        isOpen={isSearchDrawerOpen}
        onClose={() => setSearchDrawerOpen(false)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        handleSearch={handleSearch}
        isPending={isPending}
      />

      <main className="container mx-auto p-4 sm:p-6 md:p-8">
        {!results && !isPending && (
          <div className="space-y-12">
            <section className="grid md:grid-cols-2 gap-8 items-center">
              <div className="bg-white p-2 shadow-lg rounded-md">
                <Image
                  src={mainJournal.imageUrl}
                  alt={mainJournal.title}
                  width={600}
                  height={800}
                  className="w-full h-auto"
                  data-ai-hint={mainJournal.imageHint}
                  priority
                />
              </div>
              <div className="text-center md:text-left">
                <h2 className="text-4xl font-light mb-6">{mainJournal.date}</h2>
                <Button size="lg" className="bg-primary hover:bg-primary/90">Read now</Button>
              </div>
            </section>
            <section>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {otherJournals.map(journal => (
                  <JournalCard key={journal.id} journal={journal} />
                ))}
              </div>
            </section>
          </div>
        )}
        
        <div className="space-y-8 mt-8">
          {isPending && <SearchResultsSkeleton />}
          
          {results && (
            <div className="animate-in fade-in duration-500 space-y-8 max-w-4xl mx-auto">
                <Button variant="outline" onClick={() => { setResults(null); setSearchQuery(''); }}>&larr; Back to Journals</Button>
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
                          <FileText className="h-5 w-5 mt-1 text-accent-foreground flex-shrink-0" />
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
        </div>
      </main>
      <footer className="w-full text-center py-6 mt-auto">
        <p className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} The BMJ. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

const SearchResultsSkeleton = () => (
  <div className="space-y-8 max-w-4xl mx-auto">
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
