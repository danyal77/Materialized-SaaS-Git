import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
          <h1 className="text-4xl lg:text-5xl font-black text-black mb-2" data-testid="page-title">
            FOUNDER & VISIONARY
          </h1>
          <h2 className="text-2xl lg:text-3xl font-bold text-gray-800 mb-4" data-testid="founder-name">
            Bethanie Ashton
          </h2>
          <p className="text-lg text-gray-700 max-w-2xl mx-auto">
            Transforming the intersection of entertainment and commerce through AI innovation and ethical business practices.
          </p>
        </div>

        {/* Background Story */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black">
              From Performance to Platform Innovation
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-700">
            <p className="text-lg mb-4" data-testid="background-story">
              Award-winning international producer, documentary filmmaker, and screenwriter, Bethanie is an early 
              investor in video AI and shopified film entertainment. Trained as a stage actor and multi-disciplinary 
              performer, she has directed more than 25 short films and documentaries that incorporate fashion and 
              shoppable product placements.
            </p>
            <p className="mb-4">
              Her global impact agency, ONE30M, has produced programs at Milan, New York, Miami, and Paris Fashion Weeks. 
              She has appeared in TVCs and presented red carpet and studio interviews for major media outlets. Her most 
              recent biopic "Cruel Beautiful" won several awards, cementing her reputation as a visionary storyteller.
            </p>
            <p>
              Currently working between Chicago headquarters and events in the French capital, Bethanie runs Backstage Tango, 
              offering introspective insights into daily happenings while running a global impact agency. Her media partners 
              include L'Officiel Arabia, Fashion Revolution Global, Schon, and Luxiders.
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

        {/* Leadership Principles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-section-contrast">
            <CardHeader>
              <CardTitle className="text-black">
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
              <CardTitle className="text-black">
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
              <CardTitle className="text-black">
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
            <CardTitle className="text-black">
              Journey to Materialized
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-start gap-4" data-testid="timeline-item-performance">
                <div className="w-4 h-4 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h4 className="font-semibold text-black mb-1">Early Career - Stage & Screen</h4>
                  <p className="text-gray-700">Trained as a stage actor and multi-disciplinary performer, appearing 
                  in TVCs and presenting red carpet & studio interviews for major media outlets.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4" data-testid="timeline-item-film">
                <div className="w-4 h-4 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h4 className="font-semibold text-black mb-1">Film & Documentary Career</h4>
                  <p className="text-gray-700">Directed more than 25 short films and documentaries incorporating 
                  fashion & shoppable product placements. Recent biopic "Cruel Beautiful" won several awards.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4" data-testid="timeline-item-ai">
                <div className="w-4 h-4 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h4 className="font-semibold text-black mb-1">2019 - ONE30M Global Impact Agency</h4>
                  <p className="text-gray-700">Founded global impact agency producing programs at Milan, New York, 
                  Miami, and Paris Fashion Weeks. Relocated from West LA to Italy with 5-month old identical twins.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4" data-testid="timeline-item-materialized">
                <div className="w-4 h-4 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h4 className="font-semibold text-black mb-1">Present - Materialized & Backstage Tango</h4>
                  <p className="text-gray-700">Operating between Chicago headquarters and Paris, running Backstage Tango 
                  and producing at Paris Fashion Week and F1 Grand Prix Monte Carlo while launching Materialized platform.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Impact & Vision */}
        <Card className="bg-section-contrast">
          <CardHeader>
            <CardTitle className="text-black">
              Impact & Future Vision
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-700">
            <p className="text-lg mb-4">
              Currently dividing her time between Chicago headquarters and the French capital, Bethanie leads 
              Materialized while managing life as an American in Paris with hip-height twins. Her work spans 
              productions at Paris Fashion Week and F1 Grand Prix Monte Carlo.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-black mb-2">Current Projects</h4>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                    <span>Backstage Tango - Global impact agency insights</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                    <span>Paris Fashion Week productions</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                    <span>F1 Grand Prix Monte Carlo events</span>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-black mb-2">Media Partnerships</h4>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                    <span>L'Officiel Arabia</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                    <span>Fashion Revolution Global</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                    <span>Schon and Luxiders</span>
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