import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import bethanieProfilePath from "@assets/Bethanie profile headshot2_1757846498292.jpg";
import bulletPointPath from "@assets/MATERIALIZED bullet points_1757862897832.png";
import materializedLogoPath from "@assets/Materialized short logo_1757844362772.png";

export default function About() {
  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header Padding */}
        <div className="h-24"></div>

        {/* Return Button */}
        <div className="mb-8">
          <Link href="/">
            <Button
              variant="outline"
              className="text-white border-white hover:bg-white hover:text-black transition-all duration-300"
              data-testid="return-button"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Return
            </Button>
          </Link>
        </div>
        
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl lg:text-6xl font-black text-white mb-6 drop-shadow-2xl" 
              data-testid="page-title">
            About
          </h1>
        </div>

        {/* Founder Profile Section */}
        <div className="mb-16">
          <Card className="bg-[#eeeae3] border border-[#404040]/20 shadow-2xl"
                style={{
                  boxShadow: '0 20px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)'
                }}>
            <CardContent className="p-0">
              <div className="flex flex-col lg:flex-row">
                {/* Profile Image - Full height on left */}
                <div className="lg:w-1/2">
                  <div className="relative w-full h-[600px] lg:h-[700px]"
                       style={{
                         background: 'linear-gradient(145deg, #404040, #303030)',
                         borderRadius: '8px 0 0 8px'
                       }}>
                    <img 
                      src={bethanieProfilePath} 
                      alt="Bethanie - Founder of Materialized" 
                      className="w-full h-full object-cover object-center"
                      style={{
                        borderRadius: '8px 0 0 8px'
                      }}
                    />
                  </div>
                </div>
                
                {/* Founder Story Text - Right side */}
                <div className="lg:w-1/2 p-12 flex flex-col justify-center">
                  <h2 className="text-4xl font-black text-[#404040] mb-8">Founder Story</h2>
                  <div className="text-black space-y-6 leading-relaxed">
                    <p className="text-lg">
                      A pioneering ad-tech agency connecting entertainment with commerce through AI-powered interactive video experiences that transform how audiences engage with culture globally.
                    </p>
                    <p className="text-lg">
                      What began as a broadcasting platform for shoppable video in 2016 has evolved into a global ad-tech agency transforming how audiences engage with fashion, culture, and entertainment.
                    </p>
                    <p className="text-lg">
                      From delivering innovative case studies to Sony and Universal to creating radically transparent marketplaces, we've consistently pushed the boundaries of commerce and cultural connectivity.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Core Principles - Grey violet 3D effect cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <Card className="bg-gradient-to-br from-[#eeeae3] to-[#dcd5cf] border border-[#404040]/20 shadow-xl hover:shadow-2xl transition-all duration-300"
                style={{
                  boxShadow: '0 15px 30px rgba(64,64,64,0.3), inset 0 1px 0 rgba(255,255,255,0.2)'
                }}>
            <CardHeader>
              <CardTitle className="text-[#404040] font-black text-xl">
                Cultural Innovation
              </CardTitle>
            </CardHeader>
            <CardContent className="text-black leading-relaxed">
              Combining creative expertise with technological innovation to revolutionize 
              commerce through entertainment, making cultural experiences interactive and accessible.
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-[#eeeae3] to-[#dcd5cf] border border-[#404040]/20 shadow-xl hover:shadow-2xl transition-all duration-300"
                style={{
                  boxShadow: '0 15px 30px rgba(64,64,64,0.3), inset 0 1px 0 rgba(255,255,255,0.2)'
                }}>
            <CardHeader>
              <CardTitle className="text-[#404040] font-black text-xl">
                Global Impact
              </CardTitle>
            </CardHeader>
            <CardContent className="text-black leading-relaxed">
              Creating technology that serves communities worldwide, protecting the environment, 
              supporting emerging designers, and fostering meaningful cultural exchange.
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-[#eeeae3] to-[#dcd5cf] border border-[#404040]/20 shadow-xl hover:shadow-2xl transition-all duration-300"
                style={{
                  boxShadow: '0 15px 30px rgba(64,64,64,0.3), inset 0 1px 0 rgba(255,255,255,0.2)'
                }}>
            <CardHeader>
              <CardTitle className="text-[#404040] font-black text-xl">
                Strategic Partnerships
              </CardTitle>
            </CardHeader>
            <CardContent className="text-black leading-relaxed">
              Building an ecosystem where creators, brands, cultural institutions, and embassies 
              collaborate for shared success, celebrating and commercializing culture responsibly.
            </CardContent>
          </Card>
        </div>

        {/* Agency Evolution Timeline - Remove icons */}
        <Card className="bg-[#eeeae3] border border-[#404040]/20 shadow-2xl mb-12"
              style={{
                boxShadow: '0 20px 40px rgba(64,64,64,0.3), inset 0 1px 0 rgba(255,255,255,0.1)'
              }}>
          <CardHeader className="text-center pb-8">
            <CardTitle className="text-[#404040] text-3xl font-black">
              Agency Evolution
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            {/* Horizontal Timeline Container */}
            <div className="relative">
              {/* Timeline Line */}
              <div className="absolute top-8 left-0 right-0 h-0.5 bg-[#404040]/30"></div>
              
              {/* Horizontal Scrolling Container */}
              <div className="overflow-x-auto pb-4">
                <div className="flex gap-12 min-w-max">
                  
                  <div className="flex-shrink-0 w-80 relative" data-testid="timeline-item-2016">
                    {/* Timeline Node */}
                    <div className="absolute top-6 left-6 w-4 h-4 bg-[#404040] rounded-full border-4 border-[#eeeae3] z-10"></div>
                    <div className="pt-16 px-6">
                      <h4 className="font-black text-[#404040] mb-3 text-lg">2016 - Shoppable Video Platform</h4>
                      <p className="text-black leading-relaxed">Launched pioneering broadcasting platform for interactive commerce experiences.</p>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 w-80 relative" data-testid="timeline-item-2017">
                    <div className="absolute top-6 left-6 w-4 h-4 bg-[#404040] rounded-full border-4 border-[#eeeae3] z-10"></div>
                    <div className="pt-16 px-6">
                      <h4 className="font-black text-[#404040] mb-3 text-lg">2017 - Studio Partnerships</h4>
                      <p className="text-black leading-relaxed">Case studies delivered to Sony, Universal Music, and major production studios.</p>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 w-80 relative" data-testid="timeline-item-2018">
                    <div className="absolute top-6 left-6 w-4 h-4 bg-[#404040] rounded-full border-4 border-[#eeeae3] z-10"></div>
                    <div className="pt-16 px-6">
                      <h4 className="font-black text-[#404040] mb-3 text-lg">2018 - Transparent Marketplace</h4>
                      <p className="text-black leading-relaxed">Built radically transparent fashion marketplace showcasing ethical commitments.</p>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 w-80 relative" data-testid="timeline-item-2021">
                    <div className="absolute top-6 left-6 w-4 h-4 bg-[#404040] rounded-full border-4 border-[#eeeae3] z-10"></div>
                    <div className="pt-16 px-6">
                      <h4 className="font-black text-[#404040] mb-3 text-lg">2021 - Global Fashion Expansion</h4>
                      <p className="text-black leading-relaxed">Presented at Dubai Fashion Week, NYFW, and Miami Swim Week.</p>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 w-80 relative" data-testid="timeline-item-2022">
                    <div className="absolute top-6 left-6 w-4 h-4 bg-[#404040] rounded-full border-4 border-[#eeeae3] z-10"></div>
                    <div className="pt-16 px-6">
                      <h4 className="font-black text-[#404040] mb-3 text-lg">2022 - Ethique Magazine</h4>
                      <p className="text-black leading-relaxed">Published industry mindful-living publication covering fashion and lifestyle sectors.</p>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 w-80 relative" data-testid="timeline-item-2023">
                    <div className="absolute top-6 left-6 w-4 h-4 bg-[#404040] rounded-full border-4 border-[#eeeae3] z-10"></div>
                    <div className="pt-16 px-6">
                      <h4 className="font-black text-[#404040] mb-3 text-lg">2023 - Milan VIP Lounge</h4>
                      <p className="text-black leading-relaxed">Launched VIP creator events fostering connections between emerging and established designers.</p>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 w-80 relative" data-testid="timeline-item-2024">
                    <div className="absolute top-6 left-6 w-4 h-4 bg-[#404040] rounded-full border-4 border-[#eeeae3] z-10"></div>
                    <div className="pt-16 px-6">
                      <h4 className="font-black text-[#404040] mb-3 text-lg">2024 - Fashion ReWeek</h4>
                      <p className="text-black leading-relaxed">Sponsored 6 minority-owned designers for their first Paris Fashion Week showcase.</p>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 w-80 relative" data-testid="timeline-item-2025">
                    <div className="absolute top-6 left-6 w-4 h-4 bg-[#404040] rounded-full border-4 border-[#eeeae3] z-10"></div>
                    <div className="pt-16 px-6">
                      <h4 className="font-black text-[#404040] mb-3 text-lg">2025 - Cultural AI Platform</h4>
                      <p className="text-black leading-relaxed">Embassy partnerships delivering Cultural Exploration showcases, making Culture Clickable through AI video tools.</p>
                    </div>
                  </div>
                  
                </div>
              </div>
              
              {/* Scroll Indicator */}
              <div className="text-center mt-4">
                <p className="text-[#404040]/60 text-sm">← Scroll horizontally to explore our journey →</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Current Operations & Future Vision - Only section with bullets */}
        <Card className="bg-[#eeeae3] border border-[#404040]/20 shadow-2xl"
              style={{
                boxShadow: '0 20px 40px rgba(64,64,64,0.3), inset 0 1px 0 rgba(255,255,255,0.1)'
              }}>
          <CardHeader>
            <CardTitle className="text-[#404040] text-3xl font-black text-center mb-8">
              Current Operations & Future Vision
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <p className="text-xl text-black text-center mb-12 leading-relaxed max-w-4xl mx-auto">
              Our ad-tech agency continues to expand its influence across major fashion weeks, film festivals, and cultural events 
              while developing cutting-edge AI tools that make cultural experiences commercially viable and accessible worldwide.
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div>
                <h4 className="font-black text-[#404040] text-xl mb-6">Active Initiatives</h4>
                <ul className="space-y-4">
                  <li className="flex items-center gap-4">
                    <img src={bulletPointPath} alt="" className="w-4 h-4 flex-shrink-0" />
                    <span className="text-black text-lg">Cultural Exploration Showcases with Embassy Partners</span>
                  </li>
                  <li className="flex items-center gap-4">
                    <img src={bulletPointPath} alt="" className="w-4 h-4 flex-shrink-0" />
                    <span className="text-black text-lg">VIP Lounge Productions at Major Events</span>
                  </li>
                  <li className="flex items-center gap-4">
                    <img src={bulletPointPath} alt="" className="w-4 h-4 flex-shrink-0" />
                    <span className="text-black text-lg">AI-Powered Video Commerce Platform Development</span>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-black text-[#404040] text-xl mb-6">Strategic Partnerships</h4>
                <ul className="space-y-4">
                  <li className="flex items-center gap-4">
                    <img src={bulletPointPath} alt="" className="w-4 h-4 flex-shrink-0" />
                    <span className="text-black text-lg">International Embassy Collaborations</span>
                  </li>
                  <li className="flex items-center gap-4">
                    <img src={bulletPointPath} alt="" className="w-4 h-4 flex-shrink-0" />
                    <span className="text-black text-lg">Paris Fashion Week & Cannes Film Festival</span>
                  </li>
                  <li className="flex items-center gap-4">
                    <img src={bulletPointPath} alt="" className="w-4 h-4 flex-shrink-0" />
                    <span className="text-black text-lg">Emerging Designer Support Programs</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-[#eeeae3] via-[#dcd5cf] to-[#eeeae3] mt-16 -mx-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-4xl font-black text-gray-900 mb-6">
              Ready to Partner with Us?
            </h2>
            <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto">
              Join our network of creators, brands, and cultural institutions transforming video commerce globally.
            </p>
            <Button
              size="lg"
              onClick={() => window.open('https://calendly.com/one30million/consultation', '_blank')}
              className="bg-black hover:bg-gray-800 text-white text-lg px-10 py-8 transform hover:scale-105 transition-all duration-300 shadow-2xl hover:shadow-3xl border-2 border-white/30 hover:border-white/50"
              data-testid="partner-cta"
              style={{
                background: 'linear-gradient(145deg, #2a2a2a, #000000, #1a1a1a)',
                borderRadius: '30px',
                boxShadow: '0 15px 35px rgba(0,0,0,0.5), 0 5px 15px rgba(0,0,0,0.3), inset 0 2px 4px rgba(255,255,255,0.1), inset 0 -2px 4px rgba(0,0,0,0.3)'
              }}
            >
              Partner with us
              <ArrowRight className="ml-3 h-6 w-6" />
            </Button>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="bg-[#303030] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <img 
                src={materializedLogoPath} 
                alt="Materialized" 
                className="h-8 w-auto mb-4 filter brightness-0 invert"
              />
              <p className="text-gray-400 mb-4">
                The future of video commerce is here. Transform your content into revenue with AI-powered interactive experiences.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link 
                    href="/"
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer text-left"
                    data-testid="footer-features"
                  >
                    Features
                  </Link>
                </li>
                <li>
                  <Link 
                    href="/"
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer text-left"
                    data-testid="footer-pricing"
                  >
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link 
                    href="/embed"
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                    data-testid="footer-api-docs"
                  >
                    API Docs
                  </Link>
                </li>
                <li>
                  <a 
                    href="mailto:partners@one30m.com"
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                    data-testid="footer-support"
                  >
                    Support
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link 
                    href="/about"
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer text-left"
                    data-testid="footer-about"
                  >
                    About
                  </Link>
                </li>
                <li>
                  <Link 
                    href="/analytics"
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                    data-testid="footer-blog"
                  >
                    Analytics
                  </Link>
                </li>
                <li>
                  <Link 
                    href="/profile"
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                    data-testid="footer-careers"
                  >
                    Profile
                  </Link>
                </li>
                <li>
                  <a 
                    href="mailto:hello@materialized.com"
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                    data-testid="footer-contact"
                  >
                    Contact
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 Materialized. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}