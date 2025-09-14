import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import evolutionIconPath from "@assets/MATERIALIZED evolution icon_1757846255564.png";
import bethanieProfilePath from "@assets/Bethanie profile headshot2_1757846498292.jpg";

export default function About() {
  return (
    <div className="min-h-screen" 
         style={{
           background: `linear-gradient(135deg, 
             #8B7FA8 0%, 
             #6C6B93 25%, 
             #4A4A6A 50%, 
             #6C6B93 75%, 
             #8B7FA8 100%)`,
           backgroundAttachment: 'fixed'
         }}>
      <div className="max-w-7xl mx-auto p-6">
        {/* Header Padding */}
        <div className="h-24"></div>
        
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl lg:text-6xl font-black text-white mb-6 drop-shadow-2xl" 
              data-testid="page-title"
              style={{textShadow: '0 4px 20px rgba(0,0,0,0.5)'}}>
            About Materialized
          </h1>
          <p className="text-xl text-white/90 max-w-4xl mx-auto leading-relaxed drop-shadow-lg">
            A pioneering ad-tech agency connecting entertainment with commerce through AI-powered interactive video experiences that transform how audiences engage with culture globally.
          </p>
        </div>

        {/* Founder Profile Section */}
        <div className="mb-16">
          <Card className="bg-gradient-to-br from-white/20 via-white/15 to-white/10 backdrop-blur-md border border-white/30 shadow-2xl mb-8"
                style={{
                  boxShadow: '0 20px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.3)'
                }}>
            <CardContent className="p-8">
              <div className="flex flex-col lg:flex-row items-center gap-8">
                {/* Profile Image Placeholder - Full width, responsive */}
                <div className="w-full lg:w-1/2">
                  <div className="relative w-full h-96 lg:h-[500px] rounded-2xl overflow-hidden"
                       style={{
                         background: 'linear-gradient(45deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))',
                         border: '2px solid rgba(255,255,255,0.2)',
                         boxShadow: '0 15px 30px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.2)'
                       }}>
                    <img 
                      src={bethanieProfilePath} 
                      alt="Bethanie - Founder of Materialized" 
                      className="w-full h-full object-cover object-center"
                      style={{
                        filter: 'contrast(1.1) brightness(1.05)'
                      }}
                    />
                    {/* Glass overlay for premium effect */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-white/10 pointer-events-none"></div>
                  </div>
                </div>
                
                {/* About the Founder Text */}
                <div className="w-full lg:w-1/2">
                  <h2 className="text-3xl font-black text-white mb-6 drop-shadow-lg">About the Founder</h2>
                  <div className="text-white/90 space-y-4 leading-relaxed">
                    <p className="text-lg">
                      [Please provide Bethanie's summarized bio to include in this Founder Story section]
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Agency Story - Consolidated */}
        <Card className="bg-gradient-to-br from-white/20 via-white/15 to-white/10 backdrop-blur-md border border-white/30 shadow-2xl mb-12"
              style={{
                boxShadow: '0 20px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.3)'
              }}>
          <CardHeader>
            <CardTitle className="text-white text-2xl font-black drop-shadow-lg">
              Pioneering Ad-Tech Through Cultural Innovation
            </CardTitle>
          </CardHeader>
          <CardContent className="text-white/90 p-8">
            <p className="text-lg mb-6 leading-relaxed" data-testid="background-story">
              What began as a broadcasting platform for shoppable video in 2016 has evolved into a global ad-tech agency transforming 
              how audiences engage with fashion, culture, and entertainment. From delivering innovative case studies to Sony and Universal 
              to creating radically transparent marketplaces, we've consistently pushed the boundaries of commerce and cultural connectivity.
            </p>
            <p className="text-lg leading-relaxed">
              Our work spans building transparent fashion marketplaces, presenting at international fashion weeks, and launching emerging 
              designers on global stages. Through strategic partnerships with embassies and cultural institutions, we've made culture 
              itself clickable through our AI-powered video commerce platform.
            </p>
          </CardContent>
        </Card>

        {/* Core Principles - Consolidated */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <Card className="bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-md border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300"
                style={{
                  boxShadow: '0 15px 30px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.2)'
                }}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-3 h-3 rounded-full"
                     style={{
                       background: 'linear-gradient(45deg, #C0C0C0, #E8E8E8)',
                       boxShadow: '0 2px 4px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.8)'
                     }}></div>
                <CardTitle className="text-white font-black drop-shadow-md">
                  Cultural Innovation
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="text-white/85 leading-relaxed">
              Combining creative expertise with technological innovation to revolutionize 
              commerce through entertainment, making cultural experiences interactive and accessible.
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-md border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300"
                style={{
                  boxShadow: '0 15px 30px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.2)'
                }}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-3 h-3 rounded-full"
                     style={{
                       background: 'linear-gradient(45deg, #C0C0C0, #E8E8E8)',
                       boxShadow: '0 2px 4px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.8)'
                     }}></div>
                <CardTitle className="text-white font-black drop-shadow-md">
                  Global Impact
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="text-white/85 leading-relaxed">
              Creating technology that serves communities worldwide, protecting the environment, 
              supporting emerging designers, and fostering meaningful cultural exchange.
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-md border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300"
                style={{
                  boxShadow: '0 15px 30px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.2)'
                }}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-3 h-3 rounded-full"
                     style={{
                       background: 'linear-gradient(45deg, #C0C0C0, #E8E8E8)',
                       boxShadow: '0 2px 4px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.8)'
                     }}></div>
                <CardTitle className="text-white font-black drop-shadow-md">
                  Strategic Partnerships
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="text-white/85 leading-relaxed">
              Building an ecosystem where creators, brands, cultural institutions, and embassies 
              collaborate for shared success, celebrating and commercializing culture responsibly.
            </CardContent>
          </Card>
        </div>

        {/* Agency Evolution Timeline */}
        <Card className="bg-gradient-to-br from-white/20 via-white/15 to-white/10 backdrop-blur-md border border-white/30 shadow-2xl mb-12"
              style={{
                boxShadow: '0 20px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.3)'
              }}>
          <CardHeader className="text-center pb-8">
            <div className="flex items-center justify-center gap-4 mb-4">
              <img src={evolutionIconPath} alt="Evolution" className="w-12 h-12 drop-shadow-lg" />
              <CardTitle className="text-white text-3xl font-black drop-shadow-lg">
                Agency Evolution
              </CardTitle>
              <img src={evolutionIconPath} alt="Evolution" className="w-12 h-12 drop-shadow-lg" />
            </div>
          </CardHeader>
          <CardContent className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* 2016-2018 */}
              <div className="space-y-6">
                <div className="flex items-start gap-4" data-testid="timeline-item-2016">
                  <div className="w-5 h-5 rounded-full mt-1 flex-shrink-0"
                       style={{
                         background: 'linear-gradient(45deg, #C0C0C0, #E8E8E8, #C0C0C0)',
                         boxShadow: '0 3px 6px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1px 0 rgba(0,0,0,0.2)'
                       }}></div>
                  <div>
                    <h4 className="font-bold text-white mb-2 text-lg drop-shadow-md">2016 - Shoppable Video Platform</h4>
                    <p className="text-white/80 leading-relaxed">Launched pioneering broadcasting platform for interactive commerce experiences.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4" data-testid="timeline-item-2017">
                  <div className="w-5 h-5 rounded-full mt-1 flex-shrink-0"
                       style={{
                         background: 'linear-gradient(45deg, #C0C0C0, #E8E8E8, #C0C0C0)',
                         boxShadow: '0 3px 6px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1px 0 rgba(0,0,0,0.2)'
                       }}></div>
                  <div>
                    <h4 className="font-bold text-white mb-2 text-lg drop-shadow-md">2017 - Studio Partnerships</h4>
                    <p className="text-white/80 leading-relaxed">Case studies delivered to Sony, Universal Music, and major production studios.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4" data-testid="timeline-item-2018">
                  <div className="w-5 h-5 rounded-full mt-1 flex-shrink-0"
                       style={{
                         background: 'linear-gradient(45deg, #C0C0C0, #E8E8E8, #C0C0C0)',
                         boxShadow: '0 3px 6px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1px 0 rgba(0,0,0,0.2)'
                       }}></div>
                  <div>
                    <h4 className="font-bold text-white mb-2 text-lg drop-shadow-md">2018 - Transparent Marketplace</h4>
                    <p className="text-white/80 leading-relaxed">Built radically transparent fashion marketplace showcasing ethical commitments.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4" data-testid="timeline-item-2021">
                  <div className="w-5 h-5 rounded-full mt-1 flex-shrink-0"
                       style={{
                         background: 'linear-gradient(45deg, #C0C0C0, #E8E8E8, #C0C0C0)',
                         boxShadow: '0 3px 6px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1px 0 rgba(0,0,0,0.2)'
                       }}></div>
                  <div>
                    <h4 className="font-bold text-white mb-2 text-lg drop-shadow-md">2021 - Global Fashion Expansion</h4>
                    <p className="text-white/80 leading-relaxed">Presented at Dubai Fashion Week, NYFW, and Miami Swim Week.</p>
                  </div>
                </div>
              </div>
              
              {/* 2022-2025 */}
              <div className="space-y-6">
                <div className="flex items-start gap-4" data-testid="timeline-item-2022">
                  <div className="w-5 h-5 rounded-full mt-1 flex-shrink-0"
                       style={{
                         background: 'linear-gradient(45deg, #C0C0C0, #E8E8E8, #C0C0C0)',
                         boxShadow: '0 3px 6px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1px 0 rgba(0,0,0,0.2)'
                       }}></div>
                  <div>
                    <h4 className="font-bold text-white mb-2 text-lg drop-shadow-md">2022 - Ethique Magazine</h4>
                    <p className="text-white/80 leading-relaxed">Published industry mindful-living publication covering fashion and lifestyle sectors.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4" data-testid="timeline-item-2023">
                  <div className="w-5 h-5 rounded-full mt-1 flex-shrink-0"
                       style={{
                         background: 'linear-gradient(45deg, #C0C0C0, #E8E8E8, #C0C0C0)',
                         boxShadow: '0 3px 6px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1px 0 rgba(0,0,0,0.2)'
                       }}></div>
                  <div>
                    <h4 className="font-bold text-white mb-2 text-lg drop-shadow-md">2023 - Milan VIP Lounge</h4>
                    <p className="text-white/80 leading-relaxed">Launched VIP creator events fostering connections between emerging and established designers.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4" data-testid="timeline-item-2024">
                  <div className="w-5 h-5 rounded-full mt-1 flex-shrink-0"
                       style={{
                         background: 'linear-gradient(45deg, #C0C0C0, #E8E8E8, #C0C0C0)',
                         boxShadow: '0 3px 6px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1px 0 rgba(0,0,0,0.2)'
                       }}></div>
                  <div>
                    <h4 className="font-bold text-white mb-2 text-lg drop-shadow-md">2024 - Fashion ReWeek</h4>
                    <p className="text-white/80 leading-relaxed">Sponsored 6 minority-owned designers for their first Paris Fashion Week showcase.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4" data-testid="timeline-item-2025">
                  <div className="w-5 h-5 rounded-full mt-1 flex-shrink-0"
                       style={{
                         background: 'linear-gradient(45deg, #C0C0C0, #E8E8E8, #C0C0C0)',
                         boxShadow: '0 3px 6px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1px 0 rgba(0,0,0,0.2)'
                       }}></div>
                  <div>
                    <h4 className="font-bold text-white mb-2 text-lg drop-shadow-md">2025 - Cultural AI Platform</h4>
                    <p className="text-white/80 leading-relaxed">Embassy partnerships delivering Cultural Exploration showcases, making Culture Clickable through AI video tools.</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Current Operations & Future Vision */}
        <Card className="bg-gradient-to-br from-white/20 via-white/15 to-white/10 backdrop-blur-md border border-white/30 shadow-2xl"
              style={{
                boxShadow: '0 20px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.3)'
              }}>
          <CardHeader>
            <CardTitle className="text-white text-3xl font-black text-center drop-shadow-lg mb-8">
              Current Operations & Future Vision
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <p className="text-xl text-white/90 text-center mb-12 leading-relaxed max-w-4xl mx-auto">
              Our ad-tech agency continues to expand its influence across major fashion weeks, film festivals, and cultural events 
              while developing cutting-edge AI tools that make cultural experiences commercially viable and accessible worldwide.
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div>
                <h4 className="font-black text-white text-xl mb-6 drop-shadow-md">Active Initiatives</h4>
                <ul className="space-y-4">
                  <li className="flex items-center gap-4">
                    <div className="w-4 h-4 rounded-full flex-shrink-0"
                         style={{
                           background: 'linear-gradient(45deg, #C0C0C0, #E8E8E8)',
                           boxShadow: '0 2px 4px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.8)'
                         }}></div>
                    <span className="text-white/85 text-lg">Cultural Exploration Showcases with Embassy Partners</span>
                  </li>
                  <li className="flex items-center gap-4">
                    <div className="w-4 h-4 rounded-full flex-shrink-0"
                         style={{
                           background: 'linear-gradient(45deg, #C0C0C0, #E8E8E8)',
                           boxShadow: '0 2px 4px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.8)'
                         }}></div>
                    <span className="text-white/85 text-lg">VIP Lounge Productions at Major Events</span>
                  </li>
                  <li className="flex items-center gap-4">
                    <div className="w-4 h-4 rounded-full flex-shrink-0"
                         style={{
                           background: 'linear-gradient(45deg, #C0C0C0, #E8E8E8)',
                           boxShadow: '0 2px 4px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.8)'
                         }}></div>
                    <span className="text-white/85 text-lg">AI-Powered Video Commerce Platform Development</span>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-black text-white text-xl mb-6 drop-shadow-md">Strategic Partnerships</h4>
                <ul className="space-y-4">
                  <li className="flex items-center gap-4">
                    <div className="w-4 h-4 rounded-full flex-shrink-0"
                         style={{
                           background: 'linear-gradient(45deg, #C0C0C0, #E8E8E8)',
                           boxShadow: '0 2px 4px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.8)'
                         }}></div>
                    <span className="text-white/85 text-lg">International Embassy Collaborations</span>
                  </li>
                  <li className="flex items-center gap-4">
                    <div className="w-4 h-4 rounded-full flex-shrink-0"
                         style={{
                           background: 'linear-gradient(45deg, #C0C0C0, #E8E8E8)',
                           boxShadow: '0 2px 4px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.8)'
                         }}></div>
                    <span className="text-white/85 text-lg">Paris Fashion Week & Cannes Film Festival</span>
                  </li>
                  <li className="flex items-center gap-4">
                    <div className="w-4 h-4 rounded-full flex-shrink-0"
                         style={{
                           background: 'linear-gradient(45deg, #C0C0C0, #E8E8E8)',
                           boxShadow: '0 2px 4px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.8)'
                         }}></div>
                    <span className="text-white/85 text-lg">Emerging Designer Support Programs</span>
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