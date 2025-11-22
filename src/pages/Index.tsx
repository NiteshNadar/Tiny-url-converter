import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Link as LinkIcon, CheckCircle2, Copy } from "lucide-react";
import confetti from "canvas-confetti";

const Index = () => {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!url.trim()) {
      toast({
        title: "Error",
        description: "Please enter a URL",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      console.log("Sending request to webhook with URL:", url);
      
      const response = await fetch("https://nongracious-sau-resiniferous.ngrok-free.dev/webhook-production/tinyurl", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        mode: "cors",
        body: JSON.stringify({ url }),
      });
      
      console.log("Response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to process URL: ${response.status} - ${errorText}`);
      }

      // Check if response has content
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server did not return JSON. Check your webhook configuration.");
      }

      const text = await response.text();
      if (!text || text.trim() === "") {
        throw new Error("Server returned an empty response");
      }

      let data;
      try {
        data = JSON.parse(text);
      } catch (parseError) {
        console.error("Failed to parse JSON:", text);
        throw new Error("Server returned invalid JSON. Response: " + text.substring(0, 100));
      }

      console.log("Webhook response:", data);
      setResult(data);
      
      // Celebration confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF00FF', '#00FFFF', '#8B5CF6'],
      });
      
      toast({
        title: "Success! 🎉",
        description: "URL shortened successfully!",
      });
    } catch (error) {
      console.error("Request failed:", error);
      
      let errorMessage = "Failed to process URL";
      if (error instanceof Error) {
        if (error.message.includes("fetch")) {
          errorMessage = "Cannot connect to webhook. Please check: 1) Is ngrok running? 2) Is your n8n workflow active? 3) Does the webhook allow CORS?";
        } else {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: "Connection Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-background">
      {/* Cyberpunk grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20" />
      
      {/* Animated glow orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[100px] animate-pulse" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: "1s" }} />
      
      <div className="relative container mx-auto px-4 py-20">
        <div className="max-w-2xl mx-auto text-center space-y-8">
          {/* Hero Section */}
          <div className="space-y-4">
            <h1 className="text-6xl font-bold tracking-tight">
              <span className="neon-text-pink">Tiny URL</span>{" "}
              <span className="neon-text-cyan">Converter</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Long URL to Short URL Converter
            </p>
          </div>

          {/* URL Input Form */}
          <Card className="glass neon-border p-8 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-primary" />
                <Input
                  type="url"
                  placeholder="Enter your URL here..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="pl-10 h-12 bg-background/50 border-primary/30 focus:border-primary text-foreground placeholder:text-muted-foreground"
                  disabled={loading}
                />
              </div>
              
              <Button
                type="submit"
                className="w-full h-12 bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity text-primary-foreground font-semibold"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Convert"
                )}
              </Button>
            </form>

            {/* Result Display */}
            {result && (
              <div className="mt-6 p-6 rounded-lg glass neon-border space-y-4 animate-fade-in">
                <div className="flex items-center gap-2 text-primary">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-semibold text-lg">Your Converted URL:</span>
                </div>
                
                {(() => {
                  // Extract URL from message or other fields
                  let shortUrl = '';
                  
                  if (result.message) {
                    // Extract URL from message string like "🎉 Congratulations! This is your tiny URL: https://tinyurl.com/..."
                    const urlMatch = result.message.match(/(https?:\/\/[^\s]+)/);
                    shortUrl = urlMatch ? urlMatch[1] : '';
                  } else {
                    // Fallback to direct fields
                    shortUrl = result.output || result.shortUrl || result.short_url || 
                               result.url || result.tinyurl || result.result || 
                               result.data?.output || result.data?.url || '';
                  }
                  
                  return (
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-gradient-to-r from-primary/10 to-accent/10 p-5 rounded-lg border-2 border-primary/50 hover:border-primary transition-colors">
                        <a 
                          href={shortUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-primary font-mono text-xl font-semibold break-all hover:text-accent transition-colors"
                        >
                          {shortUrl}
                        </a>
                      </div>
                      
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-14 w-14 border-2 border-primary/50 hover:bg-primary/20 hover:border-primary transition-all"
                        onClick={() => {
                          navigator.clipboard.writeText(shortUrl);
                          toast({
                            title: "Copied!",
                            description: "URL copied to clipboard",
                          });
                        }}
                      >
                        <Copy className="h-6 w-6 text-primary" />
                      </Button>
                    </div>
                  );
                })()}
              </div>
            )}
          </Card>

        </div>
      </div>
    </div>
  );
};

export default Index;
