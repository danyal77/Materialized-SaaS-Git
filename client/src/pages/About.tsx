import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import bethanieProfilePath from "@assets/Bethanie profile headshot2_1757846498292.jpg";
import bulletPointPath from "@assets/MATERIALIZED bullet points_1757862897832.png";
import timelineSphere from "@assets/MATERIALIZED bullet points_1757863348971.png";
import sphereIcon from "@assets/MATERIALIZED bullet points_1757864527812.png";
import materializedLogoPath from "@assets/Materialized short logo_1757844362772.png";

export default function About() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8f6f3] via-[#eeeae3] to-[#dcd5cf]">
      
      {/* Announcement Bar */}
      <div className="bg-black text-white py-3 overflow-hidden relative">
        <div className="whitespace-nowrap animate-scroll">
          <a 
            href="https://calendly.com/one30million/consultation" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center font-black text-base hover:text-gray-300 transition-colors duration-300"
            data-testid="announcement-bar-link"
            style={{ fontFamily: '"SCR-N Five", "Courier New", monospace', fontSize: '16px' }}
          >
            <span>BOOK DEMO</span>
            <img src={sphereIcon} alt="" className="w-4 h-4 mx-3" />
            <span>MONETIZE YOUR VIDEO ENTERTAINMENT</span>
            <img src={sphereIcon} alt="" className="w-4 h-4 mx-3" />
            <span>BOOK DEMO</span>
            <img src={sphereIcon} alt="" className="w-4 h-4 mx-3" />
            <span>MONETIZE YOUR VIDEO ENTERTAINMENT</span>
            <img src={sphereIcon} alt="" className="w-4 h-4 mx-3" />
            <span>BOOK DEMO</span>
            <img src={sphereIcon} alt="" className="w-4 h-4 mx-3" />
            <span>MONETIZE YOUR VIDEO ENTERTAINMENT</span>
            <img src={sphereIcon} alt="" className="w-4 h-4 mx-3" />
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Header Padding */}
        <div className="h-24"></div>

        {/* Return Arrow */}
        <div className="mb-8">
          <Link href="/">
            <button
              className="p-3 hover:bg-black/5 rounded-full transition-all duration-200 active:scale-95 active:bg-black/10"
              data-testid="return-arrow"
            >
              <ArrowLeft className="h-6 w-6 text-black" />
            </button>
          </Link>
        </div>
        
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl lg:text-5xl font-black text-[#404040] mb-6 drop-shadow-2xl" 
              data-testid="page-title">
            About
          </h1>
        </div>

        {/* Founder Profile Section */}
        <div className="mb-16">
          <div className="flex flex-col lg:flex-row gap-12">
            {/* Profile Image - Left side */}
            <div className="lg:w-1/2">
              <div className="relative w-full h-[600px] lg:h-[700px] rounded-lg overflow-hidden shadow-2xl">
                <img 
                  src={bethanieProfilePath} 
                  alt="Bethanie - Founder of Materialized" 
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
            
            {/* Founder Story Text - Right side */}
            <div className="lg:w-1/2 flex flex-col justify-center">
              <h2 className="text-[24px] font-black text-[#404040] mb-6">Founder Story</h2>
              <div className="text-[#404040] space-y-4 leading-relaxed">
                <p className="text-base">
                  Bethanie is a trained multi-disciplinary performer, raised on the stage as a pianist, vocalist, in ballet and contemporary dance, and actor in theatre and film. Her artistic foundation spans decades of creative expression across multiple performance disciplines.
                </p>
                <p className="text-base">
                  As an early investor in video AI, Ashton has directed more than 25 short films and documentaries that incorporate shoppable product placements, cultural storytelling and geopolitical subjects. Her pioneering work bridges the gap between entertainment and commerce through innovative video technology.
                </p>
                <p className="text-base">
                  As the founder of global impact agency, ONE30M, she has led her team in producing immersive programs and media at Milan, New York, Miami, and Paris Fashion Weeks, Cannes Film Festival and Dubai Fashion Week. Her agency consistently delivers transformative experiences at the world's most prestigious cultural events.
                </p>
                <p className="text-base">
                  As an environmentalist and mother to twin girls, Ashton leads with EQ and worldly perspective to ensure ONE30M and its tech products meet social and environmental impact goals. Her leadership philosophy combines artistic vision with meaningful purpose for global positive change.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Core Principles - Grey violet 3D effect cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <Card className="bg-gradient-to-br from-violet-100/40 via-gray-100/60 to-violet-50/30 border border-violet-300/30 shadow-xl hover:shadow-2xl transition-all duration-300"
                style={{
                  boxShadow: '0 20px 40px rgba(139,69,195,0.15), 0 8px 16px rgba(107,114,128,0.1), inset 0 2px 4px rgba(255,255,255,0.3), inset 0 -2px 4px rgba(139,69,195,0.1)',
                  backdropFilter: 'blur(8px)',
                  background: 'linear-gradient(135deg, rgba(196,181,253,0.2), rgba(229,231,235,0.4), rgba(221,214,254,0.15))'
                }}>
            <CardHeader>
              <CardTitle className="text-[#404040] font-black text-lg">
                Cultural Innovation
              </CardTitle>
            </CardHeader>
            <CardContent className="text-black leading-relaxed text-base">
              Combining creative expertise with technological innovation to revolutionize 
              commerce through entertainment, making cultural experiences interactive and accessible.
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-violet-100/40 via-gray-100/60 to-violet-50/30 border border-violet-300/30 shadow-xl hover:shadow-2xl transition-all duration-300"
                style={{
                  boxShadow: '0 20px 40px rgba(139,69,195,0.15), 0 8px 16px rgba(107,114,128,0.1), inset 0 2px 4px rgba(255,255,255,0.3), inset 0 -2px 4px rgba(139,69,195,0.1)',
                  backdropFilter: 'blur(8px)',
                  background: 'linear-gradient(135deg, rgba(196,181,253,0.2), rgba(229,231,235,0.4), rgba(221,214,254,0.15))'
                }}>
            <CardHeader>
              <CardTitle className="text-[#404040] font-black text-lg">
                Global Impact
              </CardTitle>
            </CardHeader>
            <CardContent className="text-black leading-relaxed text-base">
              Creating technology that serves communities worldwide, protecting the environment, 
              supporting emerging designers, and fostering meaningful cultural exchange.
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-violet-100/40 via-gray-100/60 to-violet-50/30 border border-violet-300/30 shadow-xl hover:shadow-2xl transition-all duration-300"
                style={{
                  boxShadow: '0 20px 40px rgba(139,69,195,0.15), 0 8px 16px rgba(107,114,128,0.1), inset 0 2px 4px rgba(255,255,255,0.3), inset 0 -2px 4px rgba(139,69,195,0.1)',
                  backdropFilter: 'blur(8px)',
                  background: 'linear-gradient(135deg, rgba(196,181,253,0.2), rgba(229,231,235,0.4), rgba(221,214,254,0.15))'
                }}>
            <CardHeader>
              <CardTitle className="text-[#404040] font-black text-lg">
                Strategic Partnerships
              </CardTitle>
            </CardHeader>
            <CardContent className="text-black leading-relaxed text-base">
              Building an ecosystem where creators, brands, cultural institutions, and embassies 
              collaborate for shared success, celebrating and commercializing culture responsibly.
            </CardContent>
          </Card>
        </div>

        {/* Agency Evolution Announcement Bar */}
        <div className="bg-[#404040] text-white py-3 overflow-hidden relative mb-8 mt-20 -mx-6">
          <div className="whitespace-nowrap animate-scroll">
            <div className="inline-flex items-center font-black text-base"
                 style={{ fontFamily: '"SCR-N Five", "Courier New", monospace', fontSize: '16px' }}>
              <span>AGENCY EVOLUTION</span>
              <img src={sphereIcon} alt="" className="w-4 h-4 mx-3" />
              <span>TRANSFORMING VIDEO COMMERCE</span>
              <img src={sphereIcon} alt="" className="w-4 h-4 mx-3" />
              <span>AGENCY EVOLUTION</span>
              <img src={sphereIcon} alt="" className="w-4 h-4 mx-3" />
              <span>TRANSFORMING VIDEO COMMERCE</span>
              <img src={sphereIcon} alt="" className="w-4 h-4 mx-3" />
              <span>AGENCY EVOLUTION</span>
              <img src={sphereIcon} alt="" className="w-4 h-4 mx-3" />
              <span>TRANSFORMING VIDEO COMMERCE</span>
              <img src={sphereIcon} alt="" className="w-4 h-4 mx-3" />
            </div>
          </div>
        </div>

        {/* Agency Evolution Timeline */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-[42px] font-black text-[#404040] mb-6">
              Agency Evolution
            </h2>
          </div>
          
          {/* Horizontal Timeline Container */}
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute top-8 left-0 right-0 h-0.5 bg-[#404040]/30"></div>
            
            {/* Horizontal Scrolling Container */}
            <div className="overflow-x-auto pb-4">
              <div className="flex gap-12 min-w-max">
                  
                  <div className="flex-shrink-0 w-80 relative" data-testid="timeline-item-2016">
                    {/* Timeline Node */}
                    <img src={timelineSphere} alt="" className="absolute top-4 left-4 w-6 h-6 z-10" />
                    <div className="pt-16 px-6">
                      <h4 className="font-black text-[#404040] mb-3 text-base">2016 - Shoppable Video Platform</h4>
                      <p className="text-black leading-relaxed text-base">Launched pioneering broadcasting platform for interactive commerce experiences.</p>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 w-80 relative" data-testid="timeline-item-2017">
                    <img src={timelineSphere} alt="" className="absolute top-4 left-4 w-6 h-6 z-10" />
                    <div className="pt-16 px-6">
                      <h4 className="font-black text-[#404040] mb-3 text-base">2017 - Studio Partnerships</h4>
                      <p className="text-black leading-relaxed text-base">Case studies delivered to Sony, Universal Music, and major production studios.</p>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 w-80 relative" data-testid="timeline-item-2018">
                    <img src={timelineSphere} alt="" className="absolute top-4 left-4 w-6 h-6 z-10" />
                    <div className="pt-16 px-6">
                      <h4 className="font-black text-[#404040] mb-3 text-base">2018 - Transparent Marketplace</h4>
                      <p className="text-black leading-relaxed text-base">Built radically transparent fashion marketplace showcasing ethical commitments.</p>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 w-80 relative" data-testid="timeline-item-2021">
                    <img src={timelineSphere} alt="" className="absolute top-4 left-4 w-6 h-6 z-10" />
                    <div className="pt-16 px-6">
                      <h4 className="font-black text-[#404040] mb-3 text-base">2021 - Global Fashion Expansion</h4>
                      <p className="text-black leading-relaxed text-base">Presented at Dubai Fashion Week, NYFW, and Miami Swim Week.</p>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 w-80 relative" data-testid="timeline-item-2022">
                    <img src={timelineSphere} alt="" className="absolute top-4 left-4 w-6 h-6 z-10" />
                    <div className="pt-16 px-6">
                      <h4 className="font-black text-[#404040] mb-3 text-base">2022 - Ethique Magazine</h4>
                      <p className="text-black leading-relaxed text-base">Published industry mindful-living publication covering fashion and lifestyle sectors.</p>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 w-80 relative" data-testid="timeline-item-2023">
                    <img src={timelineSphere} alt="" className="absolute top-4 left-4 w-6 h-6 z-10" />
                    <div className="pt-16 px-6">
                      <h4 className="font-black text-[#404040] mb-3 text-base">2023 - Milan VIP Lounge</h4>
                      <p className="text-black leading-relaxed text-base">Launched VIP creator events fostering connections between emerging and established designers.</p>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 w-80 relative" data-testid="timeline-item-2024">
                    <img src={timelineSphere} alt="" className="absolute top-4 left-4 w-6 h-6 z-10" />
                    <div className="pt-16 px-6">
                      <h4 className="font-black text-[#404040] mb-3 text-base">2024 - Fashion ReWeek</h4>
                      <p className="text-black leading-relaxed text-base">Sponsored 6 minority-owned designers for their first Paris Fashion Week showcase.</p>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 w-80 relative" data-testid="timeline-item-2025">
                    <img src={timelineSphere} alt="" className="absolute top-4 left-4 w-6 h-6 z-10" />
                    <div className="pt-16 px-6">
                      <h4 className="font-black text-[#404040] mb-3 text-base">2025 - Cultural AI Platform</h4>
                      <p className="text-black leading-relaxed text-base">Embassy partnerships delivering Cultural Exploration showcases, making Culture Clickable through AI video tools.</p>
                    </div>
                  </div>
                  
                </div>
              </div>
            </div>
        </div>

        {/* Current Operations & Future Vision */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-[24px] font-black text-[#404040] mb-6">
              Current Operations & Future Vision
            </h2>
            <p className="text-[#404040] max-w-4xl mx-auto text-base">
              Our ad-tech agency continues to expand its influence across major fashion weeks, film festivals, and cultural events 
              while developing cutting-edge AI tools that make cultural experiences commercially viable and accessible worldwide.
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <h4 className="font-black text-[#404040] text-lg mb-6">Active Initiatives</h4>
              <ul className="space-y-4">
                <li className="flex items-center gap-4">
                  <img src={bulletPointPath} alt="" className="w-4 h-4 flex-shrink-0" />
                  <span className="text-[#404040] text-base">Cultural Exploration Showcases with Embassy Partners</span>
                </li>
                <li className="flex items-center gap-4">
                  <img src={bulletPointPath} alt="" className="w-4 h-4 flex-shrink-0" />
                  <span className="text-[#404040] text-base">VIP Lounge Productions at Major Events</span>
                </li>
                <li className="flex items-center gap-4">
                  <img src={bulletPointPath} alt="" className="w-4 h-4 flex-shrink-0" />
                  <span className="text-[#404040] text-base">AI-Powered Video Commerce Platform Development</span>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-black text-[#404040] text-lg mb-6">Strategic Partnerships</h4>
              <ul className="space-y-4">
                <li className="flex items-center gap-4">
                  <img src={bulletPointPath} alt="" className="w-4 h-4 flex-shrink-0" />
                  <span className="text-[#404040] text-base">International Embassy Collaborations</span>
                </li>
                <li className="flex items-center gap-4">
                  <img src={bulletPointPath} alt="" className="w-4 h-4 flex-shrink-0" />
                  <span className="text-[#404040] text-base">Paris Fashion Week & Cannes Film Festival</span>
                </li>
                <li className="flex items-center gap-4">
                  <img src={bulletPointPath} alt="" className="w-4 h-4 flex-shrink-0" />
                  <span className="text-[#404040] text-base">Emerging Designer Support Programs</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-[#eeeae3] via-[#dcd5cf] to-[#eeeae3]">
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
                    href="/careers"
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                    data-testid="footer-careers"
                  >
                    Careers
                  </Link>
                </li>
                <li>
                  <Link 
                    href="/profile"
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                    data-testid="footer-profile"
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