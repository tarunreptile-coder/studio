"use client";

import { useState, useEffect } from "react";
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
          BMJ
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
  isLoading,
  chatMessages,
  setChatMessages,
  setResults
}: {
  isOpen: boolean;
  onClose: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  handleSearch: () => void;
  isLoading: boolean;
  chatMessages: any[];
  setChatMessages: (messages: any[]) => void;
  setResults: (results: RagResponse | null) => void;
}) => (
  <Sheet open={isOpen} onOpenChange={onClose}>
    <SheetContent side="left" className="bg-[#1a1a1a] text-white p-0 border-none w-[350px] sm:w-[400px]">
      <div className="flex flex-col h-full">
        <header className="bg-primary p-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Search</h2>
          <Button variant="ghost" size="icon" onClick={() => {
            onClose();
            setChatMessages([]);
            setResults(null);
          }} className="text-white hover:bg-white/10">
            <X className="h-5 w-5" />
          </Button>
        </header>
        <div className="p-6 flex-grow flex flex-col gap-4">
          <form onSubmit={(e) => { e.preventDefault(); handleSearch(); }} className="flex flex-col gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="search"
                placeholder="Search with AI"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-gray-700 border-gray-600 text-white rounded-md pl-10 h-12"
                aria-label="Search query"
              />
            </div>
            <Button type="submit" disabled={isLoading || !searchQuery.trim()} className="w-full justify-center bg-gray-600 hover:bg-gray-500 text-white font-semibold h-10">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Searching...
                </>
              ) : (
                "Search"
              )}
            </Button>
          </form>
          <div className="flex-grow overflow-y-auto space-y-4 -mr-6 pr-6">
            {chatMessages.map((msg, index) => (
              <div key={index} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`p-3 rounded-lg max-w-sm ${msg.type === 'user' ? 'bg-primary text-primary-foreground' : 'bg-gray-700 text-white'}`}>
                  <MarkdownRenderer content={msg.content} />
                  {msg.sources && msg.sources.length > 0 && (
                     <Card className="mt-4 bg-gray-800 border-gray-700">
                     <CardHeader className="p-3">
                       <CardTitle className="text-sm text-white">Sources</CardTitle>
                     </CardHeader>
                     <CardContent className="p-3">
                       <div className="space-y-2">
                         {msg.sources.map((source: any, idx: number) => (
                           <div key={idx} className="p-2 border border-gray-600 rounded-lg bg-gray-700 hover:bg-gray-600 transition-colors text-xs">
                             <div className="flex items-start gap-2">
                               <FileText className="h-4 w-4 mt-0.5 text-gray-400 flex-shrink-0" />
                               <div className="flex-grow overflow-hidden">
                                 <p className="font-mono text-gray-400 truncate">
                                   {source.metadata?.['x-amz-bedrock-kb-source-uri'] || 'Unknown source'}
                                 </p>
                                 <a 
                                   href={source.link} 
                                   target="_blank" 
                                   rel="noopener noreferrer" 
                                   className="font-medium text-blue-400 hover:underline"
                                 >
                                   View Document
                                 </a>
                                 {source.highlightText && <p className="text-gray-300 mt-1 italic line-clamp-2">...{source.highlightText}...</p>}
                               </div>
                             </div>
                           </div>
                         ))}
                       </div>
                     </CardContent>
                   </Card>
                  )}
                </div>
              </div>
            ))}
             {isLoading && chatMessages.length > 0 && chatMessages[chatMessages.length - 1].type === 'user' && (
                <div className="flex justify-start">
                    <div className="p-3 rounded-lg max-w-sm bg-gray-700 text-white">
                        <Loader2 className="h-5 w-5 animate-spin" />
                    </div>
                </div>
             )}
          </div>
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
  const [isLoading, setIsLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [isSearchDrawerOpen, setSearchDrawerOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setSessionId(getOrCreateSessionId());
  }, []);

  const mapChatData = (chatData: any[]) => {
    return chatData.map((item: any, index: number) => ({
      id: `${item.type}-${index}`,
      type: item.type === 'human' ? 'user' : 'assistant',
      content: item.message,
      timestamp: new Date(),
    }));
  };

  const handleAIQuery = async () => {
    if (!searchQuery.trim() || !sessionId) return;
  
    const userMessage = {
      id: Date.now().toString(),
      type: "user",
      content: searchQuery,
      timestamp: new Date(),
    };
  
    setChatMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setSearchQuery("");
  
    try {
      const requestBody = {
        sessionId: sessionId,
        prompt: searchQuery,
        knowledgeBaseIds: [
          "PKOYDVX0TU"
        ],
      };
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 90000);
  
      const response = await fetch("https://n63lvu2frh7tchqi5taofnrwai0iszkt.lambda-url.us-east-1.on.aws/", {
        method: "POST",
        headers: {   
              "Content-Type": "application/json" 
            },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
  
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setResults(data);
      
      let assistantContent = data.generatedText;
      let assistantSources = data.sources;
  
      if (assistantContent.trim() === '') {
        assistantContent = `Here are some matching results for '${searchQuery}'`;
      } else {
        assistantSources = data.sources.map((source: any) => {
          if (source.link && source.metadata && source.metadata['x-amz-bedrock-kb-document-page-number']) {
            const pageNumber = source.metadata['x-amz-bedrock-kb-document-page-number'];
            const updatedLink = `${source.link}#page=${pageNumber}`;
            return { ...source, originalLink: source.link, link: updatedLink };
          }
        
          if (source.link) {
            const url = new URL(source.link);
            const filenameWithExtension = url.pathname.substring(url.pathname.lastIndexOf('/') + 1);
            const filename = filenameWithExtension.replace(/\.(txt|html|pdf)$/i, '');
            const localLink = `/blog/${filename}`;
            const highlightText = source.content
            return { ...source, originalLink: source.link, link: localLink, highlightText: highlightText };
          }
        
          return source;
        });
      }
  
      const newHistory = data.conversationHistory ? mapChatData(data.conversationHistory) : [];
      if (newHistory.length > 0) newHistory.pop(); 
      
      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: assistantContent,
        timestamp: new Date(),
        sources: assistantSources,
      };

      const finalHistory = newHistory.length > 0 ? newHistory : [userMessage];
      setChatMessages([...finalHistory, assistantMessage]);
      
    } catch (error) {
      console.error("Error handling AI query:", error);
      const errorMessageContent = error instanceof Error ? error.message : "I'm sorry, an error occurred. Please try again later.";
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: errorMessageContent,
        timestamp: new Date(),
      };
      setChatMessages((prev) => [...prev, errorMessage]);
      toast({
        variant: "destructive",
        title: "Search Failed",
        description: errorMessageContent,
      });
    } finally {
      setIsLoading(false);
    }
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
        handleSearch={handleAIQuery}
        isLoading={isLoading}
        chatMessages={chatMessages}
        setChatMessages={setChatMessages}
        setResults={setResults}
      />

      <main className="container mx-auto p-4 sm:p-6 md:p-8">
        {!results && !isLoading && chatMessages.length === 0 && (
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
      </main>
      <footer className="w-full text-center py-6 mt-auto">
        <p className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} BMJ. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
