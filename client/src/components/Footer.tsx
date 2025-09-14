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
    <footer className="bg-[#303030] text-white mt-20">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Company Info */}
          <div className="space-y-4">
            <h3 className="text-xl font-heading font-bold text-white">Materialized</h3>
            <p className="text-gray-400 text-sm">
              Transforming video commerce through AI-powered product recognition and ethical sourcing verification.
            </p>
            <div className="space-y-2 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#404040]" />
                <span>partners@one30m.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#404040]" />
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
            <h4 className="font-heading font-semibold text-white">
              Corporate
            </h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/about" className="hover:text-[#404040] transition-colors">About</Link></li>
              <li><Link href="/careers" className="hover:text-[#404040] transition-colors">Careers</Link></li>
              <li><span className="text-gray-400 cursor-default">Press Kit</span></li>
              <li><span className="text-gray-400 cursor-default">Investors</span></li>
              <li><Link href="/legal" className="hover:text-[#404040] transition-colors">Legal</Link></li>
            </ul>
          </div>

          {/* Mission & Values */}
          <div className="space-y-4">
            <h4 className="font-heading font-semibold text-white">
              Mission & Impact
            </h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/mission" className="hover:text-[#404040] transition-colors">Our Mission</Link></li>
              <li><Link href="/social-impact" className="hover:text-[#404040] transition-colors">Social Impact</Link></li>
              <li><Link href="/sustainability" className="hover:text-[#404040] transition-colors">Sustainability</Link></li>
              <li><Link href="/ethical-sourcing" className="hover:text-[#404040] transition-colors">Ethical Sourcing</Link></li>
              <li><Link href="/community" className="hover:text-[#404040] transition-colors">Community</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h4 className="font-heading font-semibold text-white">
              Support
            </h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/help" className="hover:text-[#404040] transition-colors">Help Center</Link></li>
              <li><Link href="/documentation" className="hover:text-[#404040] transition-colors">Documentation</Link></li>
              <li><Link href="/contact" className="hover:text-[#404040] transition-colors">Contact Support</Link></li>
              <li><Link href="/status" className="hover:text-[#404040] transition-colors">System Status</Link></li>
            </ul>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="border-t border-gray-700 pt-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-heading font-bold text-white flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#404040]" />
              Frequently Asked Questions
            </h3>
            <div className="flex gap-2">
              <Button
                variant={selectedCategory === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("all")}
                className={selectedCategory === "all" ? "bg-[#404040] hover:bg-[#303030] text-white border-[#404040]" : "bg-white hover:bg-gray-100 text-black hover:text-[#404040] border-[#404040]"}
              >
                All
              </Button>
              <Button
                variant={selectedCategory === "video" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("video")}
                className={selectedCategory === "video" ? "bg-[#404040] hover:bg-[#303030] text-white border-[#404040]" : "bg-white hover:bg-gray-100 text-black hover:text-[#404040] border-[#404040]"}
              >
                Video
              </Button>
              <Button
                variant={selectedCategory === "inventory" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("inventory")}
                className={selectedCategory === "inventory" ? "bg-[#404040] hover:bg-[#303030] text-white border-[#404040]" : "bg-white hover:bg-gray-100 text-black hover:text-[#404040] border-[#404040]"}
              >
                Inventory
              </Button>
              <Button
                variant={selectedCategory === "api" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("api")}
                className={selectedCategory === "api" ? "bg-[#404040] hover:bg-[#303030] text-white border-[#404040]" : "bg-white hover:bg-gray-100 text-black hover:text-[#404040] border-[#404040]"}
              >
                API
              </Button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredFAQs.map((faq) => (
              <div 
                key={faq.id} 
                className="border border-gray-300 rounded-lg bg-white"
              >
                <button
                  onClick={() => setExpandedFAQ(expandedFAQ === faq.id ? null : faq.id)}
                  className="w-full p-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
                  data-testid={`faq-question-${faq.id}`}
                >
                  <span className="font-medium text-white pr-4">{faq.question}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-[#404040] text-white capitalize">
                      {faq.category}
                    </Badge>
                    {expandedFAQ === faq.id ? (
                      <ChevronUp className="w-5 h-5 text-[#404040] flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-[#404040] flex-shrink-0" />
                    )}
                  </div>
                </button>
                {expandedFAQ === faq.id && (
                  <div className="p-4 pt-0 text-gray-300 text-sm" data-testid={`faq-answer-${faq.id}`}>
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Ethical Sourcing Notice */}
        <div className="border-t border-gray-700 pt-8 mb-8">
          <div className="bg-gradient-to-r from-[#404040]/10 to-[#303030]/10 p-6 rounded-lg border border-[#404040]/20">
            <div className="flex items-center gap-3 mb-4">
              <Leaf className="w-6 h-6 text-[#404040]" />
              <h3 className="text-xl font-heading font-bold text-[#404040]">Ethical Sourcing Commitment</h3>
            </div>
            <p className="text-gray-400 mb-4">
              All brands on our platform undergo rigorous verification to ensure ethical sourcing practices. 
              We mandate transparency in supply chains and sustainable production methods.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                <span className="text-gray-400">Fair Labor Practices</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                <span className="text-gray-400">Sustainable Materials</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                <span className="text-gray-400">Supply Chain Transparency</span>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-700 pt-8 text-center text-gray-400 text-sm">
          <p>&copy; 2025 Materialized Inc. All rights reserved. Shopifying Entertainment.</p>
        </div>
      </div>
      {/* AI Chatbot Button */}
      <div className="fixed bottom-6 right-6 z-50">
        {!showChatbot ? (
          <Button
            onClick={() => setShowChatbot(true)}
            className="bg-[#404040] hover:bg-[#303030] text-white rounded-full p-4 shadow-lg"
            data-testid="chatbot-toggle"
          >
            <MessageCircle className="w-6 h-6" />
          </Button>
        ) : (
          <Card className="w-80 max-h-96 bg-white border-[#404040]">
            <CardHeader className="bg-[#404040] text-white p-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-heading">AI Assistant</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowChatbot(false)}
                  className="text-white hover:bg-[#303030] p-1"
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
                          ? "bg-[#404040] text-white"
                          : "bg-gray-100 text-black"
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
                    className="bg-[#404040] hover:bg-[#303030] text-white"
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