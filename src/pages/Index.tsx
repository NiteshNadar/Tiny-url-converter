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
      const response = await fetch("https://nongracious-sau-resiniferous.ngrok-free.dev/webhook-test/tinyurl", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        mode: "cors",
        body: JSON.stringify({ url }),
      });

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
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to process URL",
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
                  "Shorten URL"
                )}
              </Button>
            </form>

            {/* Result Display */}
            {result && (
              <div className="mt-6 p-6 rounded-lg bg-background/30 border border-secondary/50 space-y-4 animate-fade-in">
                <div className="flex items-center gap-2 text-secondary">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-semibold">Your Shortened URL:</span>
                </div>
                
                {/* Try to find the shortened URL in different possible fields */}
                {(() => {
                  const shortUrl = result.output || result.shortUrl || result.short_url || 
                                   result.url || result.tinyurl || result.result || 
                                   result.data?.output || result.data?.url;
                  
                  if (shortUrl) {
                    return (
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-background/50 p-4 rounded border border-primary/30">
                          <a 
                            href={shortUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-secondary font-mono text-lg break-all hover:underline"
                          >
                            {shortUrl}
                          </a>
                        </div>
                        
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-12 w-12 border-primary/30 hover:bg-primary/10"
                          onClick={() => {
                            navigator.clipboard.writeText(shortUrl);
                            toast({
                              title: "Copied!",
                              description: "URL copied to clipboard",
                            });
                          }}
                        >
                          <Copy className="h-5 w-5 text-primary" />
                        </Button>
                      </div>
                    );
                  } else {
                    // Show the full response if we can't find a URL field
                    return (
                      <div className="bg-background/50 p-4 rounded border border-border/50">
                        <p className="text-sm text-muted-foreground mb-2">
                          Received response (check console for full details):
                        </p>
                        <pre className="text-sm text-foreground font-mono overflow-x-auto whitespace-pre-wrap break-words">
                          {JSON.stringify(result, null, 2)}
                        </pre>
                      </div>
                    );
                  }
                })()}
              </div>
            )}
          </Card>

          {/* Feature Pills */}
          <div className="flex flex-wrap justify-center gap-3">
            {["Fast", "Secure", "Reliable"].map((feature) => (
              <div
                key={feature}
                className="px-4 py-2 rounded-full glass border border-primary/30 text-sm text-foreground"
              >
                {feature}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
