import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Leaf, Users, Target, Award, Globe } from "lucide-react";

export default function Mission() {
  return (
    <div className="min-h-screen bg-section p-6">
      <div className="max-w-4xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl lg:text-5xl font-black text-black mb-4">Our Mission</h1>
          <p className="text-lg text-gray-700 max-w-2xl mx-auto">
            Transforming commerce through ethical video experiences that connect conscious consumers with verified sustainable brands.
          </p>
        </div>

        {/* Mission Statement */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Target className="w-6 h-6 text-[#885646]" />
              Our Purpose
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-700">
            <p className="text-lg mb-4">
              At Materialized, we believe that every purchase is a vote for the kind of world we want to live in. 
              Our platform bridges the gap between conscious consumers and ethical brands through immersive video commerce experiences.
            </p>
            <p>
              By leveraging AI-powered product recognition and mandatory ethical verification, we ensure that every product 
              showcased on our platform meets the highest standards of sustainability, fair labor practices, and supply chain transparency.
            </p>
          </CardContent>
        </Card>

        {/* Core Values */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-section-contrast">
            <CardHeader>
              <CardTitle className="text-black flex items-center gap-2">
                <Leaf className="w-5 h-5 text-[#885646]" />
                Sustainability
              </CardTitle>
            </CardHeader>
            <CardContent className="text-gray-700">
              Environmental responsibility is at the core of everything we do. We promote brands that prioritize 
              sustainable materials, renewable energy, and circular economy principles.
            </CardContent>
          </Card>

          <Card className="bg-section-contrast">
            <CardHeader>
              <CardTitle className="text-black flex items-center gap-2">
                <Heart className="w-5 h-5 text-[#885646]" />
                Ethical Sourcing
              </CardTitle>
            </CardHeader>
            <CardContent className="text-gray-700">
              We mandate fair labor practices, safe working conditions, and transparent supply chains. 
              Every brand undergoes rigorous verification to ensure ethical production standards.
            </CardContent>
          </Card>

          <Card className="bg-section-contrast">
            <CardHeader>
              <CardTitle className="text-black flex items-center gap-2">
                <Users className="w-5 h-5 text-[#885646]" />
                Community Impact
              </CardTitle>
            </CardHeader>
            <CardContent className="text-gray-700">
              We support brands that give back to their communities, create local employment, 
              and contribute positively to social development initiatives.
            </CardContent>
          </Card>
        </div>

        {/* Impact Metrics */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Award className="w-6 h-6 text-[#885646]" />
              Our Impact
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
              <div>
                <div className="text-3xl font-bold text-[#885646] mb-2">500+</div>
                <div className="text-gray-700">Verified Ethical Brands</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-[#885646] mb-2">1M+</div>
                <div className="text-gray-700">Conscious Consumers Reached</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-[#885646] mb-2">50+</div>
                <div className="text-gray-700">Countries Supported</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-[#885646] mb-2">95%</div>
                <div className="text-gray-700">Sustainability Compliance Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Global Reach */}
        <Card className="bg-section-contrast">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Globe className="w-6 h-6 text-[#885646]" />
              Global Commitment
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-700">
            <p className="mb-4">
              Our mission extends beyond individual transactions to create systemic change in global commerce. 
              We work with international organizations, NGOs, and regulatory bodies to establish industry standards for ethical e-commerce.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#885646] rounded-full"></div>
                <span>UN Sustainable Development Goals Partner</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#885646] rounded-full"></div>
                <span>B-Corporation Certified</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#885646] rounded-full"></div>
                <span>Fair Trade Advocate</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#885646] rounded-full"></div>
                <span>Carbon Neutral Operations</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}