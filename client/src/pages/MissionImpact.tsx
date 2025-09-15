import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Layout from "@/components/Layout";
import {
  ArrowRight,
  Users,
  Target,
  TrendingUp,
  Globe,
  BookOpen,
  Lightbulb,
  Heart,
  Building,
  Zap,
  Shield,
  ChevronRight
} from "lucide-react";

// Model images from assets
import modelImage1 from "@assets/Models for Mission Page Materialized SaaS_1757949495511.png";

interface SectionRef {
  [key: string]: HTMLElement | null;
}

export default function MissionImpact() {
  const [activeSection, setActiveSection] = useState("mission");
  const [isScrolled, setIsScrolled] = useState(false);
  const sectionsRef = useRef<SectionRef>({});

  // Section navigation data
  const sections = [
    { id: "mission", label: "Mission", href: "#mission" },
    { id: "impact", label: "Impact", href: "#impact" },
    { id: "enterprise", label: "Enterprise", href: "#enterprise" },
    { id: "solutions", label: "Solutions", href: "#solutions" },
    { id: "involved", label: "Get Involved", href: "#involved" }
  ];

  // Impact metrics for carousel
  const impactMetrics = [
    {
      title: "Global Education Crisis",
      stat: "244M",
      description: "children and youth out of school globally",
      icon: BookOpen
    },
    {
      title: "Funding Gap",
      stat: "$5T",
      description: "annual financing gap in global education",
      icon: TrendingUp
    },
    {
      title: "Literacy Challenge",
      stat: "70%",
      description: "of 10-year-olds cannot read basic text",
      icon: Target
    },
    {
      title: "Numeracy Skills",
      stat: "617M",
      description: "children lack basic numeracy skills",
      icon: Users
    }
  ];

  // Enterprise pillars for carousel
  const enterprisePillars = [
    {
      title: "Technology for Good",
      description: "Deploy AI and automation to solve societal challenges while maintaining competitive advantage",
      stat: "15-25%",
      metric: "Revenue impact from purpose-driven initiatives",
      icon: Lightbulb
    },
    {
      title: "Sustainable Innovation",
      description: "Develop solutions that generate both commercial returns and measurable social impact",
      stat: "73%",
      metric: "Global consumers prefer purpose-driven brands",
      icon: Heart
    },
    {
      title: "Stakeholder Capitalism",
      description: "Balance shareholder returns with broader stakeholder benefits including communities",
      stat: "4.2x",
      metric: "Return on investment in sustainable technology",
      icon: Building
    }
  ];

  // Solution modules for carousel
  const solutionModules = [
    {
      title: "Content Intelligence",
      description: "AI technology analyzes video content to identify natural commerce opportunities within entertainment experiences",
      features: ["Real-time AI processing", "Multi-language support", "GDPR compliant"],
      icon: Zap
    },
    {
      title: "Adaptive Learning",
      description: "Personalizes educational content based on individual learning styles and cultural backgrounds",
      features: ["Personalized content", "Cultural adaptation", "Progress tracking"],
      icon: Target
    },
    {
      title: "Impact Analytics",
      description: "Comprehensive tracking of educational outcomes, commerce performance, and social impact metrics",
      features: ["Real-time dashboards", "ROI tracking", "Impact measurement"],
      icon: Shield
    }
  ];

  // Set up IntersectionObserver for scrollspy navigation
  useEffect(() => {
    const observers = sections.map(section => {
      const element = document.getElementById(section.id);
      if (!element) return null;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveSection(section.id);
          }
        },
        { 
          rootMargin: "-20% 0px -80% 0px",
          threshold: 0.1 
        }
      );

      observer.observe(element);
      return observer;
    });

    // Track scroll position for sticky nav styling
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      observers.forEach(observer => observer?.disconnect());
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Smooth scroll to section
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  };

  // Update document title for SEO
  useEffect(() => {
    document.title = "Mission & Impact - Transforming Global Education | Materialized";
    
    // Add meta description
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Discover how Materialized revolutionizes global education through AI-powered entertainment commerce. Learn about our mission to address the $5 trillion education funding gap.');
    }
  }, []);

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Sticky Navigation */}
        <nav 
          className={`sticky top-0 z-50 transition-all duration-300 ${
            isScrolled 
              ? 'bg-white/95 backdrop-blur-sm shadow-lg border-b border-gray-200' 
              : 'bg-transparent'
          }`}
          role="navigation"
          aria-label="Page sections"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-center space-x-8 py-4">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  className={`px-4 py-2 text-sm font-medium transition-colors duration-200 border-b-2 ${
                    activeSection === section.id
                      ? 'text-black border-black'
                      : 'text-gray-600 border-transparent hover:text-gray-900 hover:border-gray-300'
                  }`}
                  aria-current={activeSection === section.id ? "page" : undefined}
                  data-testid={`link-section-${section.id}`}
                >
                  {section.label}
                </button>
              ))}
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section 
          id="mission" 
          className="relative overflow-hidden bg-gradient-to-br from-brand-lighter via-background to-brand-light py-20 lg:py-32"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative z-10 max-w-4xl mx-auto text-center">
              {/* Animated Headline */}
              <h1 
                className="text-4xl md:text-6xl lg:text-7xl font-black text-black mb-8 leading-tight animate-fade-in-carousel"
                data-testid="hero-title"
              >
                <span className="inline-block bg-gradient-to-r from-black via-gray-800 to-black bg-clip-text text-transparent animate-shimmer">
                  TRANSFORMING
                </span>
                <br />
                <span className="text-black">GLOBAL EDUCATION</span>
              </h1>
              
              {/* Fade-in Subcopy */}
              <p 
                className="text-xl lg:text-2xl text-gray-700 mb-12 leading-relaxed animate-fade-in-carousel opacity-0"
                style={{ animationDelay: '0.5s', animationFillMode: 'forwards' }}
                data-testid="hero-subtitle"
              >
                Revolutionizing how entertainment and education intersect through AI technology.
                <br />
                Creating sustainable pathways for funding global education initiatives through commerce integration.
              </p>

              <Button
                size="lg"
                className="bg-black text-white hover:bg-gray-800 px-8 py-4 text-lg font-medium animate-fade-in-carousel opacity-0"
                style={{ animationDelay: '1s', animationFillMode: 'forwards' }}
                onClick={() => scrollToSection('solutions')}
                data-testid="hero-cta-button"
              >
                Explore Our Solutions
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>

            {/* Model Image Overlay */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <img 
                src={modelImage1}
                alt="Mission impact visualization"
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/4 scale-75 w-1/3 h-auto opacity-20 object-contain hover:translate-x-0 hover:scale-90 transition-all duration-700 ease-out"
                style={{ 
                  filter: 'blur(1px)'
                }}
              />
            </div>
          </div>
        </section>

        {/* Scrolling Text Band */}
        <div className="bg-black text-white py-4 overflow-hidden">
          <div 
            className="whitespace-nowrap animate-scroll hover:animation-play-state-paused"
            style={{ 
              animationDuration: '40s'
            }}
          >
            <span className="mx-8 text-lg font-medium">
              244 MILLION CHILDREN OUT OF SCHOOL
            </span>
            <span className="mx-8 text-lg font-medium">•</span>
            <span className="mx-8 text-lg font-medium">
              $5 TRILLION EDUCATION FUNDING GAP
            </span>
            <span className="mx-8 text-lg font-medium">•</span>
            <span className="mx-8 text-lg font-medium">
              AI-POWERED SOLUTION FOR CHANGE
            </span>
            <span className="mx-8 text-lg font-medium">•</span>
            <span className="mx-8 text-lg font-medium">
              244 MILLION CHILDREN OUT OF SCHOOL
            </span>
            <span className="mx-8 text-lg font-medium">•</span>
            <span className="mx-8 text-lg font-medium">
              $5 TRILLION EDUCATION FUNDING GAP
            </span>
            <span className="mx-8 text-lg font-medium">•</span>
            <span className="mx-8 text-lg font-medium">
              AI-POWERED SOLUTION FOR CHANGE
            </span>
          </div>
        </div>

        {/* Impact Metrics Carousel */}
        <section id="impact" className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-5xl font-black text-black mb-6" data-testid="section-impact-title">
                THE GLOBAL CHALLENGE
              </h2>
              <p className="text-xl text-gray-700 max-w-3xl mx-auto">
                Understanding the scale of the global education crisis that drives our mission
              </p>
            </div>

            <Carousel 
              opts={{
                align: "start",
                loop: true,
              }}
              className="w-full"
            >
              <CarouselContent className="-ml-2 md:-ml-4">
                {impactMetrics.map((metric, index) => {
                  const Icon = metric.icon;
                  return (
                    <CarouselItem key={index} className="pl-2 md:pl-4 md:basis-1/2 lg:basis-1/3">
                      <Card 
                        className="h-full bg-gradient-to-br from-brand-lighter to-white border border-gray-200 hover:shadow-lg transition-all duration-300 hover:scale-[1.02] transform-gpu"
                        data-testid={`card-impact-${index + 1}`}
                      >
                        <CardHeader className="pb-4">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-black text-white rounded-lg">
                              <Icon className="w-6 h-6" />
                            </div>
                            <CardTitle className="text-lg font-bold text-black">
                              {metric.title}
                            </CardTitle>
                          </div>
                          <div className="text-4xl font-black text-black mb-2">
                            {metric.stat}
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-gray-700">{metric.description}</p>
                        </CardContent>
                      </Card>
                    </CarouselItem>
                  );
                })}
              </CarouselContent>
              <CarouselPrevious className="-left-12 bg-white border-gray-300" />
              <CarouselNext className="-right-12 bg-white border-gray-300" />
            </Carousel>
          </div>
        </section>

        {/* Enterprise Pillars Carousel */}
        <section id="enterprise" className="py-20 bg-gradient-to-r from-gray-900 to-black text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-5xl font-black text-white mb-6" data-testid="section-enterprise-title">
                ENTERPRISE RESPONSIBILITY
              </h2>
              <p className="text-xl text-gray-300 max-w-3xl mx-auto">
                Modern enterprises are integrating social impact into their core business strategies
              </p>
            </div>

            <Carousel 
              opts={{
                align: "start",
                loop: true,
              }}
              className="w-full"
            >
              <CarouselContent className="-ml-2 md:-ml-4">
                {enterprisePillars.map((pillar, index) => {
                  const Icon = pillar.icon;
                  return (
                    <CarouselItem key={index} className="pl-2 md:pl-4 lg:basis-1/2">
                      <Card 
                        className="h-full bg-white/95 border border-gray-200 hover:shadow-xl transition-all duration-300 hover:scale-[1.02] transform-gpu"
                        data-testid={`card-enterprise-${index + 1}`}
                      >
                        <CardHeader className="pb-4">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="p-3 bg-black text-white rounded-lg">
                              <Icon className="w-6 h-6" />
                            </div>
                            <CardTitle className="text-xl font-bold text-black">
                              {pillar.title}
                            </CardTitle>
                          </div>
                          <div className="text-center p-6 bg-gray-50 rounded-lg mb-4">
                            <div className="text-4xl font-black text-black mb-2">
                              {pillar.stat}
                            </div>
                            <div className="text-sm text-gray-700">
                              {pillar.metric}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-gray-700 leading-relaxed">
                            {pillar.description}
                          </p>
                        </CardContent>
                      </Card>
                    </CarouselItem>
                  );
                })}
              </CarouselContent>
              <CarouselPrevious className="-left-12 bg-white border-gray-300 text-black" />
              <CarouselNext className="-right-12 bg-white border-gray-300 text-black" />
            </Carousel>
          </div>
        </section>

        {/* Solution Modules Carousel */}
        <section id="solutions" className="py-20 bg-gradient-to-br from-brand-lighter via-background to-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-5xl font-black text-black mb-6" data-testid="section-solutions-title">
                AI & ENTERTAINMENT CONVERGENCE
              </h2>
              <p className="text-xl text-gray-700 max-w-3xl mx-auto">
                Our platform represents a new approach to addressing educational inequality through innovative technology
              </p>
            </div>

            <Carousel 
              opts={{
                align: "start",
                loop: true,
              }}
              className="w-full"
            >
              <CarouselContent className="-ml-2 md:-ml-4">
                {solutionModules.map((module, index) => {
                  const Icon = module.icon;
                  return (
                    <CarouselItem key={index} className="pl-2 md:pl-4 lg:basis-1/3">
                      <Card 
                        className="h-full bg-white border border-gray-200 hover:shadow-lg transition-all duration-300 hover:scale-[1.02] hover:border-gray-300 transform-gpu"
                        data-testid={`card-solution-${index + 1}`}
                      >
                        <CardHeader className="pb-4">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="p-3 bg-gradient-to-r from-black to-gray-700 text-white rounded-lg">
                              <Icon className="w-6 h-6" />
                            </div>
                            <CardTitle className="text-lg font-bold text-black">
                              {module.title}
                            </CardTitle>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <p className="text-gray-700 leading-relaxed">
                            {module.description}
                          </p>
                          <div className="space-y-2">
                            {module.features.map((feature, featureIndex) => (
                              <div key={featureIndex} className="flex items-center gap-2">
                                <ChevronRight className="w-4 h-4 text-black" />
                                <span className="text-sm text-gray-700">{feature}</span>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </CarouselItem>
                  );
                })}
              </CarouselContent>
              <CarouselPrevious className="-left-12 bg-white border-gray-300" />
              <CarouselNext className="-right-12 bg-white border-gray-300" />
            </Carousel>
          </div>
        </section>

        {/* Get Involved CTA Section */}
        <section id="involved" className="py-20 bg-black text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl lg:text-5xl font-black text-white mb-6" data-testid="section-involved-title">
              JOIN OUR MISSION
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-12">
              Ready to be part of the solution? Partner with us to create sustainable pathways for global education funding through purpose-driven commerce.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-2xl font-bold mb-2">Educational Access</div>
                <div className="text-gray-400">Making quality education more accessible worldwide</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold mb-2">Innovative Technology</div>
                <div className="text-gray-400">AI solutions that serve educational and social good</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold mb-2">Community Impact</div>
                <div className="text-gray-400">Building partnerships for lasting positive change</div>
              </div>
            </div>

            <div className="mt-12">
              <Button
                size="lg"
                className="bg-white text-black hover:bg-gray-100 px-8 py-4 text-lg font-medium mr-4"
                data-testid="cta-partner-button"
              >
                Become a Partner
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-black px-8 py-4 text-lg font-medium"
                data-testid="cta-learn-more-button"
              >
                Learn More
              </Button>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}