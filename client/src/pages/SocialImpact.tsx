import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, School, Heart, Handshake, TrendingUp, MapPin } from "lucide-react";

export default function SocialImpact() {
  const impactProjects = [
    {
      title: "Digital Skills Training",
      location: "Southeast Asia",
      beneficiaries: "10,000+ artisans",
      description: "Training traditional craftspeople in digital marketing and e-commerce to expand their reach.",
      impact: "400% average income increase"
    },
    {
      title: "Fair Wage Initiative",
      location: "Latin America",
      beneficiaries: "5,000+ workers",
      description: "Working with textile manufacturers to implement living wage standards and safe working conditions.",
      impact: "50% wage improvement"
    },
    {
      title: "Educational Partnerships",
      location: "Sub-Saharan Africa",
      beneficiaries: "25 schools",
      description: "Building computer labs and providing digital literacy training in rural communities.",
      impact: "2,500 students trained"
    }
  ];

  return (
    <div className="min-h-screen bg-section p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header Padding */}
        <div className="h-8"></div>
        
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl lg:text-5xl font-black text-black mb-4">Social Impact</h1>
          <p className="text-lg text-gray-700 max-w-3xl mx-auto">
            Creating positive change in communities worldwide through ethical commerce and sustainable partnerships.
          </p>
        </div>

        {/* Impact Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card className="bg-section-contrast text-center">
            <CardContent className="pt-6">
              <Users className="w-8 h-8 text-[#885646] mx-auto mb-3" />
              <div className="text-3xl font-bold text-black mb-2">50,000+</div>
              <div className="text-gray-700">Lives Impacted</div>
            </CardContent>
          </Card>

          <Card className="bg-section-contrast text-center">
            <CardContent className="pt-6">
              <School className="w-8 h-8 text-[#885646] mx-auto mb-3" />
              <div className="text-3xl font-bold text-black mb-2">100+</div>
              <div className="text-gray-700">Educational Programs</div>
            </CardContent>
          </Card>

          <Card className="bg-section-contrast text-center">
            <CardContent className="pt-6">
              <Heart className="w-8 h-8 text-[#885646] mx-auto mb-3" />
              <div className="text-3xl font-bold text-black mb-2">$2M+</div>
              <div className="text-gray-700">Community Investment</div>
            </CardContent>
          </Card>

          <Card className="bg-section-contrast text-center">
            <CardContent className="pt-6">
              <Handshake className="w-8 h-8 text-[#885646] mx-auto mb-3" />
              <div className="text-3xl font-bold text-black mb-2">200+</div>
              <div className="text-gray-700">Partner Organizations</div>
            </CardContent>
          </Card>
        </div>

        {/* Key Initiatives */}
        <div className="mb-12">
          <h2 className="text-3xl font-heading font-bold text-black mb-8 text-center">Key Initiatives</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {impactProjects.map((project, index) => (
              <Card key={index} className="bg-section-contrast">
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <CardTitle className="text-black">{project.title}</CardTitle>
                    <Badge variant="secondary" className="bg-[#885646] text-white">
                      Active
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4 text-[#885646]" />
                    <span>{project.location}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-gray-700">{project.description}</p>
                    
                    <div className="border-t border-gray-200 pt-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Users className="w-4 h-4 text-[#885646]" />
                        <span className="font-medium text-black">Beneficiaries:</span>
                        <span className="text-gray-700">{project.beneficiaries}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-[#885646]" />
                        <span className="font-medium text-black">Impact:</span>
                        <span className="text-gray-700">{project.impact}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Community Programs */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Heart className="w-6 h-6 text-[#885646]" />
              Community Development Programs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-heading font-bold text-black mb-4">Economic Empowerment</h3>
                <ul className="space-y-3">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#885646] rounded-full"></div>
                    <span className="text-gray-700">Micro-financing for small businesses</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#885646] rounded-full"></div>
                    <span className="text-gray-700">Digital marketplace access</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#885646] rounded-full"></div>
                    <span className="text-gray-700">Business mentorship programs</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#885646] rounded-full"></div>
                    <span className="text-gray-700">Supply chain integration</span>
                  </li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-heading font-bold text-black mb-4">Education & Skills</h3>
                <ul className="space-y-3">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#885646] rounded-full"></div>
                    <span className="text-gray-700">Digital literacy workshops</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#885646] rounded-full"></div>
                    <span className="text-gray-700">Sustainable production training</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#885646] rounded-full"></div>
                    <span className="text-gray-700">Language and communication skills</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#885646] rounded-full"></div>
                    <span className="text-gray-700">Financial literacy programs</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <Card className="bg-gradient-to-r from-[#885646]/10 to-[#6d4237]/10 border border-[#885646]/20">
          <CardContent className="text-center pt-8">
            <h3 className="text-2xl font-heading font-bold text-black mb-4">Join Our Impact</h3>
            <p className="text-gray-700 mb-6 max-w-2xl mx-auto">
              Every purchase on our platform contributes to positive social change. Together, we're building 
              a more equitable and sustainable future for communities worldwide.
            </p>
            <div className="text-sm text-gray-600">
              Partner with us to create lasting impact in your supply chain communities.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}