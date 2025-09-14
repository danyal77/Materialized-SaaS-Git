import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function About() {
  return (
    <div className="min-h-screen bg-section p-6">
      <div className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl lg:text-5xl font-black text-black mb-4" data-testid="page-title">
            About Materialized
          </h1>
          <p className="text-lg text-gray-700 max-w-3xl mx-auto">
            A decade-long journey from pioneering shoppable video broadcasting to transforming global fashion and entertainment through AI-powered interactive commerce and cultural exploration.
          </p>
        </div>

        {/* Agency Story */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black">
              Pioneering Interactive Commerce Through Culture
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-700">
            <p className="text-lg mb-4" data-testid="background-story">
              What began as a broadcasting platform for shoppable video in 2016 has evolved into a global agency transforming 
              how audiences engage with fashion, culture, and entertainment. From delivering innovative case studies to major 
              entertainment studios to creating radically transparent marketplaces, our agency has consistently pushed the 
              boundaries of ethical commerce and cultural connectivity.
            </p>
            <p className="mb-4">
              Our work spans from building transparent fashion marketplaces that showcase social and environmental commitments 
              to presenting at international fashion weeks and launching emerging designers on global stages. Through strategic 
              partnerships with embassies and cultural institutions, we've made culture itself clickable through our AI-powered video tools.
            </p>
            <p>
              Operating between Chicago headquarters and key cultural capitals worldwide, we continue to bridge the gap between 
              entertainment, commerce, and meaningful cultural exchange through innovative technology and strategic partnerships.
            </p>
          </CardContent>
        </Card>

        {/* Shopifying Entertainment Concept */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black">
              Shopifying Entertainment Today
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-700">
            <p className="text-lg" data-testid="shopifying-concept">
              Shopifying entertainment means transforming traditional media consumption into interactive commerce experiences 
              where viewers become active participants in a sustainable economic ecosystem. By seamlessly integrating 
              AI-powered product recognition with ethical sourcing verification, we create immersive experiences that 
              benefit creators, brands, distributors, AND communities through a donations feature, and transparent revenue sharing and collaborative growth.
            </p>
          </CardContent>
        </Card>

        {/* Agency Principles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-section-contrast">
            <CardHeader>
              <CardTitle className="text-black">
                Cultural Innovation
              </CardTitle>
            </CardHeader>
            <CardContent className="text-gray-700">
              Our agency combines creative expertise with technological innovation to revolutionize 
              commerce through entertainment, making cultural experiences interactive and accessible 
              while maintaining unwavering ethical standards.
            </CardContent>
          </Card>

          <Card className="bg-section-contrast">
            <CardHeader>
              <CardTitle className="text-black">
                Global Impact
              </CardTitle>
            </CardHeader>
            <CardContent className="text-gray-700">
              Every project reflects our commitment to creating technology that serves communities 
              worldwide, protecting the environment, supporting emerging designers, and fostering 
              meaningful cultural exchange across international markets.
            </CardContent>
          </Card>

          <Card className="bg-section-contrast">
            <CardHeader>
              <CardTitle className="text-black">
                Strategic Partnerships
              </CardTitle>
            </CardHeader>
            <CardContent className="text-gray-700">
              We've built an ecosystem where creators, brands, cultural institutions, and embassies 
              collaborate for shared success, moving beyond traditional transactions to create 
              lasting partnerships that celebrate and commercialize culture responsibly.
            </CardContent>
          </Card>
        </div>

        {/* Company Timeline */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black">
              Agency Evolution & Milestones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-start gap-4" data-testid="timeline-item-2016">
                <div className="w-4 h-4 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h4 className="font-semibold text-black mb-1">2016 - Broadcasting Platform Launch</h4>
                  <p className="text-gray-700">Launched pioneering broadcasting platform for shoppable video, establishing the foundation for interactive commerce experiences.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4" data-testid="timeline-item-2017">
                <div className="w-4 h-4 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h4 className="font-semibold text-black mb-1">2017 - Major Studio Partnerships</h4>
                  <p className="text-gray-700">Delivered innovative case studies to Sony, Universal Music, and Production Studios in Los Angeles, demonstrating the power of shoppable content.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4" data-testid="timeline-item-2018">
                <div className="w-4 h-4 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h4 className="font-semibold text-black mb-1">2018 - Transparent Fashion Marketplace</h4>
                  <p className="text-gray-700">Built a radically transparent fashion marketplace showcasing social and environmental commitments, setting new standards for ethical e-commerce.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4" data-testid="timeline-item-2021">
                <div className="w-4 h-4 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h4 className="font-semibold text-black mb-1">2021 - Global Fashion Week Expansion</h4>
                  <p className="text-gray-700">Presented at Dubai Fashion Week, delivered interactive influencer lounge at NYFW and Miami Swim Week, establishing international presence.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4" data-testid="timeline-item-2022">
                <div className="w-4 h-4 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h4 className="font-semibold text-black mb-1">2022 - Ethique Magazine Launch</h4>
                  <p className="text-gray-700">Published Ethique magazine, an industry mindful-living publication covering fashion, travel, automotive and lifestyle sectors with ethical focus.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4" data-testid="timeline-item-2023">
                <div className="w-4 h-4 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h4 className="font-semibold text-black mb-1">2023 - Milan VIP Lounge Program</h4>
                  <p className="text-gray-700">Launched VIP Lounge creator events in Milan to facilitate brand launches and foster connections between emerging designers and established industry players.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4" data-testid="timeline-item-2024">
                <div className="w-4 h-4 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h4 className="font-semibold text-black mb-1">2024 - Fashion ReWeek Initiative</h4>
                  <p className="text-gray-700">Launched Fashion ReWeek program, sponsoring 6 minority-owned and emerging fashion designers for their first Paris Fashion Week showcase, promoting diversity in fashion.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4" data-testid="timeline-item-2025">
                <div className="w-4 h-4 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h4 className="font-semibold text-black mb-1">2025 - Cultural Exploration Platform</h4>
                  <p className="text-gray-700">Expanded media assets and VIP Lounge presence at Paris Fashion Week and Cannes Film Festival. Partnered with various Embassies to deliver Cultural Exploration showcases, making Culture Clickable through our video AI tool.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Current Operations */}
        <Card className="bg-section-contrast">
          <CardHeader>
            <CardTitle className="text-black">
              Current Operations & Future Vision
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-700">
            <p className="text-lg mb-4">
              Operating between Chicago headquarters and international cultural capitals, our agency continues 
              to expand its influence across major fashion weeks, film festivals, and cultural events while 
              developing cutting-edge AI tools that make cultural experiences commercially viable and accessible.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-black mb-2">Active Initiatives</h4>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                    <span>Cultural Exploration Showcases with Embassy Partners</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                    <span>VIP Lounge Productions at Major Events</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                    <span>AI-Powered Video Commerce Platform Development</span>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-black mb-2">Strategic Partnerships</h4>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                    <span>International Embassy Collaborations</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                    <span>Paris Fashion Week & Cannes Film Festival</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                    <span>Emerging Designer Support Programs</span>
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