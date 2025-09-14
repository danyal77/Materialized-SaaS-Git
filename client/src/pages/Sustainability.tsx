import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Leaf, Recycle, Zap, Droplets, Factory, Award } from "lucide-react";

export default function Sustainability() {
  const sustainabilityMetrics = [
    { label: "Carbon Neutral Operations", progress: 100, color: "bg-green-500" },
    { label: "Renewable Energy Usage", progress: 85, color: "bg-blue-500" },
    { label: "Waste Reduction Target", progress: 78, color: "bg-yellow-500" },
    { label: "Sustainable Packaging", progress: 92, color: "bg-purple-500" }
  ];

  const certifications = [
    { name: "B-Corporation", year: "2023", description: "Certified benefit corporation meeting social and environmental standards" },
    { name: "Carbon Trust", year: "2024", description: "Carbon neutral certification for platform operations" },
    { name: "Fair Trade", year: "2023", description: "Commitment to fair trade principles in partner selection" },
    { name: "ISO 14001", year: "2024", description: "Environmental management system certification" }
  ];

  return (
    <div className="min-h-screen bg-section p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header Padding */}
        <div className="h-8"></div>
        
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl lg:text-5xl font-black text-black mb-4">Sustainability Commitment</h1>
          <p className="text-lg text-gray-700 max-w-3xl mx-auto">
            Leading the transition to sustainable e-commerce through innovative technology, ethical partnerships, and environmental responsibility.
          </p>
        </div>

        {/* Environmental Impact */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Leaf className="w-6 h-6 text-brand-brown" />
              Environmental Impact Goals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                {sustainabilityMetrics.map((metric, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-black">{metric.label}</span>
                      <span className="text-button-hover font-bold">{metric.progress}%</span>
                    </div>
                    <Progress value={metric.progress} className="h-2" />
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-white rounded-lg border">
                  <Recycle className="w-8 h-8 text-brand-brown mx-auto mb-2" />
                  <div className="text-2xl font-bold text-black">Zero</div>
                  <div className="text-sm text-gray-600">Waste to Landfill</div>
                </div>
                <div className="text-center p-4 bg-white rounded-lg border">
                  <Zap className="w-8 h-8 text-brand-brown mx-auto mb-2" />
                  <div className="text-2xl font-bold text-black">100%</div>
                  <div className="text-sm text-gray-600">Renewable Energy</div>
                </div>
                <div className="text-center p-4 bg-white rounded-lg border">
                  <Droplets className="w-8 h-8 text-brand-brown mx-auto mb-2" />
                  <div className="text-2xl font-bold text-black">50%</div>
                  <div className="text-sm text-gray-600">Water Usage Reduction</div>
                </div>
                <div className="text-center p-4 bg-white rounded-lg border">
                  <Factory className="w-8 h-8 text-brand-brown mx-auto mb-2" />
                  <div className="text-2xl font-bold text-black">Net Zero</div>
                  <div className="text-sm text-gray-600">Carbon Emissions</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sustainable Practices */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <Card className="bg-section-contrast">
            <CardHeader>
              <CardTitle className="text-black">Platform Operations</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-button-hover rounded-full"></div>
                  <span className="text-gray-700">Cloud infrastructure powered by renewable energy</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-button-hover rounded-full"></div>
                  <span className="text-gray-700">AI optimization reducing computational waste</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-button-hover rounded-full"></div>
                  <span className="text-gray-700">Paperless operations and digital documentation</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-button-hover rounded-full"></div>
                  <span className="text-gray-700">Carbon offset programs for shipping</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-section-contrast">
            <CardHeader>
              <CardTitle className="text-black">Partner Requirements</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-button-hover rounded-full"></div>
                  <span className="text-gray-700">Sustainable material sourcing verification</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-button-hover rounded-full"></div>
                  <span className="text-gray-700">Circular economy practices implementation</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-button-hover rounded-full"></div>
                  <span className="text-gray-700">Waste reduction and recycling programs</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-button-hover rounded-full"></div>
                  <span className="text-gray-700">Environmental impact reporting</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Certifications */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Award className="w-6 h-6 text-[#885646]" />
              Certifications & Partnerships
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {certifications.map((cert, index) => (
                <div key={index} className="flex items-start gap-4 p-4 bg-white rounded-lg border">
                  <Award className="w-6 h-6 text-[#885646] mt-1" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-bold text-black">{cert.name}</h4>
                      <Badge variant="secondary" className="bg-[#885646] text-white text-xs">
                        {cert.year}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600">{cert.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Future Goals */}
        <Card className="bg-gradient-to-r from-[#885646]/10 to-[#6d4237]/10 border border-[#885646]/20">
          <CardHeader>
            <CardTitle className="text-black text-center">2030 Sustainability Goals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-[#885646]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Leaf className="w-8 h-8 text-[#885646]" />
                </div>
                <h3 className="font-heading font-bold text-black mb-2">Net Positive Impact</h3>
                <p className="text-sm text-gray-700">Remove more carbon from the atmosphere than we emit</p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-[#885646]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Recycle className="w-8 h-8 text-[#885646]" />
                </div>
                <h3 className="font-heading font-bold text-black mb-2">Circular Economy</h3>
                <p className="text-sm text-gray-700">100% of partners implementing circular business models</p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-[#885646]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Factory className="w-8 h-8 text-[#885646]" />
                </div>
                <h3 className="font-heading font-bold text-black mb-2">Supply Chain</h3>
                <p className="text-sm text-gray-700">Fully transparent and sustainable global supply networks</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}