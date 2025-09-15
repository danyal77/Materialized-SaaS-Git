import { useState } from "react";
import { Link } from "wouter";
import { 
  MessageCircle, 
  ChevronDown, 
  ChevronUp, 
  X, 
  Send,
  HelpCircle,
  Building,
  Heart,
  Leaf,
  Users,
  Mail,
  Phone,
  MapPin
} from "lucide-react";
import { SiInstagram, SiLinkedin } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import materializedLogoPath from "@assets/Materialized short logo_1757967088530.png";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: "video" | "inventory" | "api" | "general";
}

const faqData: FAQItem[] = [
  {
    id: "import-video",
    question: "How do I import a video to my library?",
    answer: "Go to Video Library > Upload Video button. Select your video file (MP4, MOV, AVI supported). Add a title, description, and tags. The AI will automatically analyze your video for product recognition once uploaded.",
    category: "video"
  },
  {
    id: "api-key-location",
    question: "Where do I find my API key to sync product inventory?",
    answer: "Navigate to Settings > API Integration. Your API key is displayed in the 'Product Sync' section. Copy the key and use it in your e-commerce platform's integration settings. Keep this key secure and never share it publicly.",
    category: "api"
  },
  {
    id: "deselect-product",
    question: "How do I deselect a product from my inventory?",
    answer: "In Product Inventory, find the product you want to deselect. Click the three dots menu > 'Remove from Active Inventory'. The product will be moved to inactive status and won't appear in video carousels.",
    category: "inventory"
  },
  {
    id: "edit-carousel",
    question: "How do I edit product carousel buttons?",
    answer: "In Video Library, select your video > Edit Product Overlays. Click on any product button to edit text, color, position, and call-to-action. Changes are saved automatically and will appear in embedded videos.",
    category: "video"
  },
  {
    id: "brand-verification",
    question: "What is the brand verification process?",
    answer: "All brands must complete ethical sourcing verification. Submit business license, supplier certifications, and sustainability documentation. Our team reviews within 3-5 business days. This ensures all products meet our ethical standards.",
    category: "general"
  },
  {
    id: "affiliate-commissions",
    question: "How are affiliate commissions calculated?",
    answer: "Commission rates start at 5% for Creators and 3% for Publishers. Brands have ultimate control over the scale of commissions and can adjust rates based on performance metrics, video engagement, and sales volume. Payments are processed monthly with detailed reporting available in your dashboard.",
    category: "general"
  }
];

export function Footer() {
  const [showChatbot, setShowChatbot] = useState(false);
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState([
    { type: "bot", message: "Hi! I'm here to help you with Materialized. Ask me about importing videos, managing inventory, or any other features." }
  ]);
  const [currentMessage, setCurrentMessage] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const handleSendMessage = () => {
    if (!currentMessage.trim()) return;

    setChatMessages(prev => [...prev, { type: "user", message: currentMessage }]);
    
    // Find relevant FAQ based on keywords
    const keywords = currentMessage.toLowerCase();
    let response = "I understand you're asking about that. Here are some helpful resources:";
    
    if (keywords.includes("video") || keywords.includes("upload") || keywords.includes("import")) {
      response = "To import a video: Go to Video Library → Upload Video → Select file → Add details. Our AI will analyze it for products automatically.";
    } else if (keywords.includes("api") || keywords.includes("key") || keywords.includes("sync")) {
      response = "Find your API key in Settings → API Integration → Product Sync section. Keep it secure and use it for e-commerce platform integration.";
    } else if (keywords.includes("product") || keywords.includes("inventory") || keywords.includes("deselect")) {
      response = "To manage products: Product Inventory → Select item → Three dots menu → Remove from Active Inventory to deselect items.";
    } else if (keywords.includes("carousel") || keywords.includes("button") || keywords.includes("edit")) {
      response = "Edit carousel buttons: Video Library → Select video → Edit Product Overlays → Click product button → Customize text, color, position.";
    }
    
    setTimeout(() => {
      setChatMessages(prev => [...prev, { type: "bot", message: response }]);
    }, 1000);
    
    setCurrentMessage("");
  };

  const filteredFAQs = selectedCategory === "all" 
    ? faqData 
    : faqData.filter(faq => faq.category === selectedCategory);

  return (
    <footer className="text-foreground dark:text-foreground mt-20 w-full" style={{ backgroundColor: '#6b5555' }}>
      <div className="w-full px-6 py-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Company Info */}
          <div className="space-y-4">
            <img 
              src={materializedLogoPath} 
              alt="Materialized" 
              className="h-8 w-auto filter brightness-0"
            />
            <p className="text-muted-foreground dark:text-muted-foreground text-sm">
              Transforming video commerce through AI-powered product recognition and ethical sourcing verification.
            </p>
            <div className="space-y-2 text-sm text-muted-foreground dark:text-muted-foreground">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-muted-foreground dark:text-muted-foreground" />
                <span>partners@one30m.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground dark:text-muted-foreground" />
                <span>(33)751-305-919</span>
              </div>
            </div>
            
            {/* Social Media Icons */}
            <div className="flex gap-3 mt-4">
              <a 
                href="https://instagram.com/join.materialized" 
                target="_blank" 
                rel="noopener noreferrer"
                className="footer-social-icon"
                data-testid="footer-instagram"
              >
                <SiInstagram className="w-5 h-5" />
              </a>
              <a 
                href="https://linkedin.com/company/one30m" 
                target="_blank" 
                rel="noopener noreferrer"
                className="footer-social-icon"
                data-testid="footer-linkedin"
              >
                <SiLinkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Corporate */}
          <div className="space-y-4">
            <h4 className="font-heading font-semibold text-foreground dark:text-foreground">
              Corporate
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground dark:text-muted-foreground">
              <li><Link href="/about" className="hover:text-accent-foreground dark:hover:text-accent-foreground hover:underline transition-colors">About</Link></li>
              <li><Link href="/careers" className="hover:text-accent-foreground dark:hover:text-accent-foreground hover:underline transition-colors">Careers</Link></li>
            </ul>
          </div>

          {/* Mission & Values */}
          <div className="space-y-4">
            <h4 className="font-heading font-semibold text-foreground dark:text-foreground">
              Mission & Impact
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground dark:text-muted-foreground">
              <li><Link href="/mission" className="hover:text-accent-foreground dark:hover:text-accent-foreground hover:underline transition-colors">Our Mission</Link></li>
              <li><Link href="/ethical-sourcing" className="hover:text-accent-foreground dark:hover:text-accent-foreground hover:underline transition-colors">Ethical Sourcing</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h4 className="font-heading font-semibold text-foreground dark:text-foreground">
              Support
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground dark:text-muted-foreground">
              <li><Link href="/help" className="hover:text-accent-foreground dark:hover:text-accent-foreground hover:underline transition-colors">Help Center</Link></li>
              <li><Link href="/documentation" className="hover:text-accent-foreground dark:hover:text-accent-foreground hover:underline transition-colors">Documentation</Link></li>
              <li><Link href="/status" className="hover:text-accent-foreground dark:hover:text-accent-foreground hover:underline transition-colors">System Status</Link></li>
            </ul>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="border-t border-border dark:border-border pt-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-heading font-bold text-foreground dark:text-foreground flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-accent-foreground dark:text-accent-foreground" />
              Frequently Asked Questions
            </h3>
            <div className="flex gap-2">
              <Button
                variant={selectedCategory === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("all")}
                className={selectedCategory === "all" ? "bg-accent hover:bg-accent/80 text-accent-foreground border-accent" : "bg-background hover:bg-muted text-foreground hover:text-accent-foreground border-border"}
              >
                All
              </Button>
              <Button
                variant={selectedCategory === "video" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("video")}
                className={selectedCategory === "video" ? "bg-accent hover:bg-accent/80 text-accent-foreground border-accent" : "bg-background hover:bg-muted text-foreground hover:text-accent-foreground border-border"}
              >
                Video
              </Button>
              <Button
                variant={selectedCategory === "inventory" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("inventory")}
                className={selectedCategory === "inventory" ? "bg-accent hover:bg-accent/80 text-accent-foreground border-accent" : "bg-background hover:bg-muted text-foreground hover:text-accent-foreground border-border"}
              >
                Inventory
              </Button>
              <Button
                variant={selectedCategory === "api" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("api")}
                className={selectedCategory === "api" ? "bg-accent hover:bg-accent/80 text-accent-foreground border-accent" : "bg-background hover:bg-muted text-foreground hover:text-accent-foreground border-border"}
              >
                API
              </Button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredFAQs.map((faq) => (
              <div 
                key={faq.id} 
                className="border border-border dark:border-border rounded-lg bg-background dark:bg-background shadow-sm"
              >
                <button
                  onClick={() => setExpandedFAQ(expandedFAQ === faq.id ? null : faq.id)}
                  className="w-full p-4 text-left flex items-center justify-between hover:bg-muted dark:hover:bg-muted transition-colors"
                  data-testid={`faq-question-${faq.id}`}
                >
                  <span className="font-medium text-foreground dark:text-foreground pr-4">{faq.question}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-accent text-accent-foreground capitalize">
                      {faq.category}
                    </Badge>
                    {expandedFAQ === faq.id ? (
                      <ChevronUp className="w-5 h-5 text-accent-foreground dark:text-accent-foreground flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-accent-foreground dark:text-accent-foreground flex-shrink-0" />
                    )}
                  </div>
                </button>
                {expandedFAQ === faq.id && (
                  <div className="p-4 pt-0 text-foreground dark:text-foreground text-sm" data-testid={`faq-answer-${faq.id}`}>
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Ethical Sourcing Notice */}
        <div className="border-t border-border dark:border-border pt-8 mb-8">
          <div className="bg-gradient-to-r from-muted/50 to-muted/30 dark:from-muted/20 dark:to-muted/10 p-6 rounded-lg border border-border dark:border-border">
            <div className="flex items-center gap-3 mb-4">
              <Leaf className="w-6 h-6 text-accent-foreground dark:text-accent-foreground" />
              <h3 className="text-xl font-heading font-bold text-foreground dark:text-foreground">Ethical Sourcing Commitment</h3>
            </div>
            <p className="text-muted-foreground dark:text-muted-foreground mb-4">
              All brands on our platform undergo rigorous verification to ensure ethical sourcing practices. 
              We mandate transparency in supply chains and sustainable production methods.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-accent-foreground dark:bg-accent-foreground rounded-full"></div>
                <span className="text-muted-foreground dark:text-muted-foreground">Fair Labor Practices</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-accent-foreground dark:bg-accent-foreground rounded-full"></div>
                <span className="text-muted-foreground dark:text-muted-foreground">Sustainable Materials</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-accent-foreground dark:bg-accent-foreground rounded-full"></div>
                <span className="text-muted-foreground dark:text-muted-foreground">Supply Chain Transparency</span>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-border dark:border-border pt-8 text-center text-muted-foreground dark:text-muted-foreground text-sm">
          <p>&copy; 2025 Materialized Inc. All rights reserved. Shopifying Entertainment.</p>
        </div>
      </div>
      {/* AI Chatbot Button */}
      <div className="fixed bottom-6 right-6 z-50">
        {!showChatbot ? (
          <Button
            onClick={() => setShowChatbot(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full p-4 shadow-lg"
            data-testid="chatbot-toggle"
          >
            <MessageCircle className="w-6 h-6" />
          </Button>
        ) : (
          <Card className="w-80 max-h-96 bg-background dark:bg-background border-border dark:border-border">
            <CardHeader className="bg-accent text-accent-foreground p-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-heading">AI Assistant</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowChatbot(false)}
                  className="text-accent-foreground hover:bg-accent/80 p-1"
                  data-testid="chatbot-close"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {/* Chat Messages */}
              <div className="max-h-48 overflow-y-auto p-4 space-y-3">
                {chatMessages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] p-2 rounded-lg text-sm ${
                        msg.type === "user"
                          ? "bg-accent text-accent-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {msg.message}
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Input Area */}
              <div className="border-t p-4">
                <div className="flex gap-2">
                  <Input
                    value={currentMessage}
                    onChange={(e) => setCurrentMessage(e.target.value)}
                    placeholder="Ask about importing videos, API keys..."
                    onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                    className="flex-1 text-sm"
                    data-testid="chatbot-input"
                  />
                  <Button
                    onClick={handleSendMessage}
                    size="sm"
                    className="bg-primary hover:bg-primary/90 text-primary-foreground"
                    data-testid="chatbot-send"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </footer>
  );
}