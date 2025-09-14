import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Heart, Sparkles, Target, Film, Zap } from "lucide-react";
import bethanieHeadshot from "@assets/Bethanie profile headshot2_1757808501039.jpg";

export default function About() {
  return (
    <div className="min-h-screen bg-section p-6">
      <div className="max-w-7xl mx-auto">
        {/* Hero Section with Bethanie's Photo */}
        <div className="text-center mb-12">
          <div className="mb-8">
            <img 
              src={bethanieHeadshot} 
              alt="Bethanie Ashton - Founder & Visionary" 
              className="w-48 h-48 rounded-full mx-auto object-cover border-4 border-[#404040] shadow-lg"
              data-testid="bethanie-headshot"
            />
          </div>
          <h1 className="text-4xl lg:text-5xl font-black text-black mb-4" data-testid="page-title">
            Founder & Visionary: Bethanie Ashton
          </h1>
          <p className="text-lg text-gray-700 max-w-2xl mx-auto">
            Transforming the intersection of entertainment and commerce through AI innovation and ethical business practices.
          </p>
        </div>

        {/* Background Story */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Film className="w-6 h-6 text-[#404040]" />
              From Performance to Platform Innovation
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-700">
            <p className="text-lg mb-4" data-testid="background-story">
              Raised as a performer, Bethanie began her career in the film and advertising industry before exploring 
              AI in 2016 with the revolutionary idea to shopify entertainment and create an ecosystem that benefited 
              from collaboration and shared earnings.
            </p>
            <p className="mb-4">
              Her unique background as a performer gave her deep insights into the entertainment industry's challenges 
              and opportunities. Recognizing the potential for AI to transform how consumers interact with products 
              through video content, she envisioned a platform that would bridge entertainment and commerce while 
              maintaining ethical standards.
            </p>
            <p>
              This vision culminated in Materialized - a platform that not only revolutionizes video commerce but 
              ensures that all participants in the ecosystem, from creators to brands to consumers, benefit from 
              collaborative success.
            </p>
          </CardContent>
        </Card>

        {/* Shopifying Entertainment Concept */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Sparkles className="w-6 h-6 text-[#404040]" />
              The Shopifying Entertainment Vision
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-700">
            <p className="text-lg" data-testid="shopifying-concept">
              Shopifying entertainment means transforming traditional media consumption into interactive commerce experiences 
              where viewers become active participants in a sustainable economic ecosystem. By seamlessly integrating 
              AI-powered product recognition with ethical sourcing verification, we create immersive experiences that 
              benefit creators, brands, and conscious consumers through transparent revenue sharing and collaborative growth.
            </p>
          </CardContent>
        </Card>

        {/* Leadership Principles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-section-contrast">
            <CardHeader>
              <CardTitle className="text-black flex items-center gap-2">
                <Target className="w-5 h-5 text-[#404040]" />
                Visionary Leadership
              </CardTitle>
            </CardHeader>
            <CardContent className="text-gray-700">
              Bethanie's unique perspective as both a creative professional and tech innovator drives 
              our mission to revolutionize commerce through entertainment while maintaining unwavering 
              ethical standards.
            </CardContent>
          </Card>

          <Card className="bg-section-contrast">
            <CardHeader>
              <CardTitle className="text-black flex items-center gap-2">
                <Heart className="w-5 h-5 text-[#404040]" />
                Ethical Innovation
              </CardTitle>
            </CardHeader>
            <CardContent className="text-gray-700">
              Every decision at Materialized reflects our founder's commitment to creating technology 
              that serves humanity while protecting the environment and supporting fair labor practices 
              across all partnerships.
            </CardContent>
          </Card>

          <Card className="bg-section-contrast">
            <CardHeader>
              <CardTitle className="text-black flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#404040]" />
                Collaborative Success
              </CardTitle>
            </CardHeader>
            <CardContent className="text-gray-700">
              Under Bethanie's leadership, we've built an ecosystem where creators, brands, and consumers 
              all benefit from shared success, moving beyond traditional transactional relationships 
              to collaborative partnerships.
            </CardContent>
          </Card>
        </div>

        {/* Company Timeline */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <User className="w-6 h-6 text-[#404040]" />
              Journey to Materialized
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-start gap-4" data-testid="timeline-item-performance">
                <div className="w-4 h-4 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h4 className="font-semibold text-black mb-1">Early Career - Performance Arts</h4>
                  <p className="text-gray-700">Built foundational understanding of entertainment industry dynamics 
                  and audience engagement through professional performance work.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4" data-testid="timeline-item-film">
                <div className="w-4 h-4 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h4 className="font-semibold text-black mb-1">Film & Advertising Industry</h4>
                  <p className="text-gray-700">Gained deep insights into content creation, brand partnerships, 
                  and the commercial side of entertainment through industry experience.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4" data-testid="timeline-item-ai">
                <div className="w-4 h-4 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h4 className="font-semibold text-black mb-1">2016 - AI Exploration Begins</h4>
                  <p className="text-gray-700">Started exploring AI applications in entertainment, recognizing 
                  the potential to revolutionize how audiences interact with content and commerce.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4" data-testid="timeline-item-materialized">
                <div className="w-4 h-4 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h4 className="font-semibold text-black mb-1">2024 - Materialized Founded</h4>
                  <p className="text-gray-700">Launched Materialized as the first platform to successfully 
                  combine AI-powered product recognition with mandatory ethical sourcing verification, 
                  creating the "shopifying entertainment" ecosystem.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Impact & Vision */}
        <Card className="bg-section-contrast">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Heart className="w-6 h-6 text-[#404040]" />
              Impact & Future Vision
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-700">
            <p className="text-lg mb-4">
              Under Bethanie's leadership, Materialized has become more than a platform—it's a movement toward 
              conscious commerce and collaborative success.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-black mb-2">Current Impact</h4>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                    <span>500+ Ethical brands verified and supported</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                    <span>1M+ Conscious consumers reached</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                    <span>10,000+ Creators earning collaborative revenue</span>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-black mb-2">Future Goals</h4>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                    <span>Global expansion of ethical commerce ecosystem</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                    <span>Industry-wide adoption of ethical verification</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                    <span>Redefining entertainment-commerce integration</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}