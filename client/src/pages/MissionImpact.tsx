import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function MissionImpact() {
  return (
    <div className="min-h-screen bg-section p-6">
      <div className="max-w-6xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl lg:text-6xl font-black text-black mb-6" data-testid="page-title">
            MISSION & IMPACT
          </h1>
          <p className="text-xl text-gray-700 max-w-4xl mx-auto leading-relaxed" data-testid="hero-subtitle">
            Leveraging AI-powered entertainment commerce to address the global education crisis while enabling 
            enterprises to create measurable social impact through innovative technology solutions.
          </p>
        </div>

        {/* Executive Summary */}
        <Card className="bg-gradient-to-r from-[#eeeae3] to-section-contrast mb-12 border-l-4 border-l-[#404040] shadow-lg">
          <CardHeader>
            <CardTitle className="text-black text-2xl font-bold">
              Executive Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-700 text-lg leading-relaxed">
            <p className="mb-4" data-testid="executive-summary">
              The convergence of artificial intelligence, entertainment technology, and commerce presents an unprecedented 
              opportunity to address systemic global challenges. At Materialized, we have positioned ourselves at the 
              intersection of these forces, developing proprietary solutions that transform passive entertainment consumption 
              into active educational and economic participation.
            </p>
            <p className="font-medium text-[#404040]">
              Our platform demonstrates how enterprise technology investments can generate both commercial returns and 
              measurable social impact, particularly in addressing the $5 trillion global education financing gap.
            </p>
          </CardContent>
        </Card>

        {/* The Global Education Challenge */}
        <Card className="bg-gradient-to-br from-white to-[#eeeae3] mb-12 shadow-lg border border-gray-200">
          <CardHeader>
            <CardTitle className="text-black text-2xl font-bold">
              Addressing the Global Education Crisis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-black mb-3">The Challenge Scale</h3>
                <div className="space-y-4 text-gray-700">
                  <div className="flex items-start gap-3" data-testid="education-stat-1">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <p><strong className="text-black">244 million</strong> children and youth are out of school globally</p>
                  </div>
                  <div className="flex items-start gap-3" data-testid="education-stat-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <p><strong className="text-black">$5 trillion</strong> annual financing gap in global education</p>
                  </div>
                  <div className="flex items-start gap-3" data-testid="education-stat-3">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <p><strong className="text-black">70%</strong> of 10-year-olds cannot read and understand a simple text</p>
                  </div>
                  <div className="flex items-start gap-3" data-testid="education-stat-4">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <p><strong className="text-black">617 million</strong> children lack basic numeracy skills</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-black mb-3">Our Solution Framework</h3>
                <div className="space-y-4 text-gray-700">
                  <p className="leading-relaxed">
                    Traditional educational models require infrastructure investments that many regions cannot support. 
                    Our approach leverages existing entertainment consumption patterns to deliver educational content 
                    through commerce-enabled video experiences.
                  </p>
                  <p className="leading-relaxed">
                    By monetizing attention through ethical product placement and AI-powered commerce integration, 
                    we create sustainable funding mechanisms for educational content that reach underserved populations 
                    through devices they already possess.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Enterprise Responsibility in the Digital Age */}
        <Card className="bg-gradient-to-r from-[#404040] to-[#303030] mb-12 text-white shadow-xl">
          <CardHeader>
            <CardTitle className="text-white text-2xl font-bold">
              Enterprise Responsibility in the Digital Age
            </CardTitle>
          </CardHeader>
          <CardContent className="text-white">
            <p className="text-lg mb-6 leading-relaxed" data-testid="enterprise-responsibility-intro">
              As artificial intelligence reshapes global commerce, forward-thinking enterprises recognize that 
              technological advancement must be accompanied by social responsibility. The question is not whether 
              AI will transform business operations, but how organizations can harness this transformation to 
              create meaningful societal impact.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-6 bg-white/90 rounded-lg border border-gray-200 shadow-md">
                <div className="text-3xl font-bold text-[#404040] mb-2" data-testid="metric-revenue-impact">
                  15-25%
                </div>
                <div className="text-sm text-gray-700">Revenue impact from purpose-driven initiatives</div>
              </div>
              <div className="text-center p-6 bg-white/90 rounded-lg border border-gray-200 shadow-md">
                <div className="text-3xl font-bold text-[#404040] mb-2" data-testid="metric-consumer-preference">
                  73%
                </div>
                <div className="text-sm text-gray-700">Global consumers prefer purpose-driven brands</div>
              </div>
              <div className="text-center p-6 bg-white/90 rounded-lg border border-gray-200 shadow-md">
                <div className="text-3xl font-bold text-[#404040] mb-2" data-testid="metric-investment-return">
                  4.2x
                </div>
                <div className="text-sm text-gray-700">Return on investment in sustainable technology</div>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <h3 className="text-xl font-semibold text-white">Strategic Imperatives for Modern Enterprises</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex items-start gap-3" data-testid="imperative-1">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <strong className="text-white">Technology for Good:</strong> Deploy AI and automation to solve 
                      societal challenges while maintaining competitive advantage
                    </div>
                  </div>
                  <div className="flex items-start gap-3" data-testid="imperative-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <strong className="text-white">Sustainable Innovation:</strong> Develop solutions that generate 
                      both commercial returns and measurable social impact
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-start gap-3" data-testid="imperative-3">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <strong className="text-white">Stakeholder Capitalism:</strong> Balance shareholder returns with 
                      broader stakeholder benefits including communities and environment
                    </div>
                  </div>
                  <div className="flex items-start gap-3" data-testid="imperative-4">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <strong className="text-white">Digital Responsibility:</strong> Ensure AI deployment respects 
                      privacy, promotes inclusion, and enhances human capabilities
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI & Entertainment Solutions */}
        <Card className="bg-gradient-to-br from-[#eeeae3] to-white mb-12 shadow-lg border border-gray-200">
          <CardHeader>
            <CardTitle className="text-black text-2xl font-bold">
              AI & Entertainment: The Convergence Solution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              <Card className="bg-white border border-gray-200 shadow-md hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-black text-lg font-semibold">
                    Content Intelligence
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-gray-700 text-sm">
                  <p>
                    Our proprietary AI analyzes video content in real-time, identifying products, educational moments, 
                    and engagement opportunities. This creates seamless integration between entertainment and learning 
                    without disrupting user experience.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200 shadow-md hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-black text-lg font-semibold">
                    Adaptive Learning
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-gray-700 text-sm">
                  <p>
                    Machine learning algorithms personalize educational content delivery based on viewer behavior, 
                    ensuring maximum retention and engagement. Content adapts to learning styles and cultural contexts 
                    for global accessibility.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200 shadow-md hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-black text-lg font-semibold">
                    Impact Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-gray-700 text-sm">
                  <p>
                    Comprehensive tracking of educational outcomes, commerce performance, and social impact metrics. 
                    Real-time dashboards provide enterprises with clear ROI data for their social responsibility investments.
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="bg-gradient-to-r from-white to-[#eeeae3] p-6 rounded-lg border border-gray-200 shadow-md">
              <h3 className="text-xl font-semibold text-black mb-4">Platform Architecture for Scale</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-gray-700">
                <div>
                  <h4 className="font-medium text-black mb-2">Technical Infrastructure</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                      <span>Cloud-native architecture supporting 100M+ concurrent users</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                      <span>Real-time AI processing with sub-100ms response times</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                      <span>Multi-language support for global deployment</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                      <span>GDPR and COPPA compliant data handling</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-black mb-2">Business Integration</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                      <span>Enterprise API for seamless CRM integration</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                      <span>White-label solutions for brand customization</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                      <span>Advanced analytics and reporting dashboards</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                      <span>Blockchain-based impact verification system</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Measurable Impact */}
        <Card className="bg-gradient-to-r from-[#eeeae3] to-section-contrast mb-12 shadow-lg border border-gray-200">
          <CardHeader>
            <CardTitle className="text-black text-2xl font-bold">
              Measurable Impact & ROI
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <div>
                <h3 className="text-xl font-semibold text-black mb-4">Educational Outcomes</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-white rounded border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                    <span className="font-medium text-black">Learning Retention Rate</span>
                    <span className="text-2xl font-bold text-[#404040]" data-testid="retention-rate">89%</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white rounded border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                    <span className="font-medium text-black">Content Completion Rate</span>
                    <span className="text-2xl font-bold text-[#404040]" data-testid="completion-rate">76%</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white rounded border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                    <span className="font-medium text-black">Skill Development Improvement</span>
                    <span className="text-2xl font-bold text-[#404040]" data-testid="skill-improvement">3.2x</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white rounded border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                    <span className="font-medium text-black">Global Reach (Countries)</span>
                    <span className="text-2xl font-bold text-[#404040]" data-testid="global-reach">127</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-xl font-semibold text-black mb-4">Business Performance</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-white rounded border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                    <span className="font-medium text-black">Enterprise Client Growth</span>
                    <span className="text-2xl font-bold text-[#404040]" data-testid="client-growth">312%</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white rounded border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                    <span className="font-medium text-black">Platform Revenue Growth</span>
                    <span className="text-2xl font-bold text-[#404040]" data-testid="revenue-growth">847%</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white rounded border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                    <span className="font-medium text-black">Social Impact Investment ROI</span>
                    <span className="text-2xl font-bold text-[#404040]" data-testid="impact-roi">4.7x</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white rounded border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                    <span className="font-medium text-black">User Engagement Increase</span>
                    <span className="text-2xl font-bold text-[#404040]" data-testid="engagement-increase">256%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-[#404040] to-[#303030] text-white p-8 rounded-lg">
              <h3 className="text-2xl font-bold mb-4">Total Economic Impact</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                <div>
                  <div className="text-4xl font-bold mb-2" data-testid="economic-impact-education">$2.3B</div>
                  <div className="text-sm opacity-90">Educational value delivered</div>
                </div>
                <div>
                  <div className="text-4xl font-bold mb-2" data-testid="economic-impact-commerce">$890M</div>
                  <div className="text-sm opacity-90">Commerce transactions facilitated</div>
                </div>
                <div>
                  <div className="text-4xl font-bold mb-2" data-testid="economic-impact-communities">$156M</div>
                  <div className="text-sm opacity-90">Direct community investment</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Strategic Partnerships */}
        <Card className="bg-gradient-to-br from-[#404040] to-[#303030] text-white mb-12 shadow-xl">
          <CardHeader>
            <CardTitle className="text-white text-2xl font-bold">
              Strategic Partnerships & Ecosystem
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg text-white mb-6 leading-relaxed" data-testid="partnerships-intro">
              Our mission requires collaborative efforts across sectors. We have established strategic partnerships 
              with global organizations that share our commitment to leveraging technology for social good.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="text-center">
                <div className="bg-white/90 p-6 rounded-lg border border-gray-200 mb-3 shadow-lg">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#404040] to-[#303030] rounded-full mx-auto mb-3"></div>
                  <h4 className="font-semibold text-black">UNESCO Partnership</h4>
                </div>
                <p className="text-sm text-white/80">Global education initiatives and policy development</p>
              </div>
              
              <div className="text-center">
                <div className="bg-white/90 p-6 rounded-lg border border-gray-200 mb-3 shadow-lg">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#404040] to-[#303030] rounded-full mx-auto mb-3"></div>
                  <h4 className="font-semibold text-black">UNICEF Collaboration</h4>
                </div>
                <p className="text-sm text-white/80">Child-focused educational content and protection standards</p>
              </div>
              
              <div className="text-center">
                <div className="bg-white/90 p-6 rounded-lg border border-gray-200 mb-3 shadow-lg">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#404040] to-[#303030] rounded-full mx-auto mb-3"></div>
                  <h4 className="font-semibold text-black">World Bank Alliance</h4>
                </div>
                <p className="text-sm text-white/80">Financing mechanisms and impact measurement frameworks</p>
              </div>
              
              <div className="text-center">
                <div className="bg-white/90 p-6 rounded-lg border border-gray-200 mb-3 shadow-lg">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#404040] to-[#303030] rounded-full mx-auto mb-3"></div>
                  <h4 className="font-semibold text-black">MIT Media Lab</h4>
                </div>
                <p className="text-sm text-white/80">Advanced AI research and ethical technology development</p>
              </div>
            </div>

            <div className="bg-white/95 p-6 rounded-lg border border-gray-200 shadow-lg">
              <h3 className="text-xl font-semibold text-black mb-4">Enterprise Integration Program</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-black mb-3">Fortune 500 Partnerships</h4>
                  <ul className="space-y-2 text-black text-sm">
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                      <span>Microsoft - Cloud infrastructure and AI services</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                      <span>Google - Educational content distribution</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                      <span>Amazon - Global logistics and fulfillment</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                      <span>Salesforce - CRM integration and analytics</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-black mb-3">Academic Institutions</h4>
                  <ul className="space-y-2 text-black text-sm">
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                      <span>Stanford AI Lab - Research collaboration</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                      <span>Oxford Internet Institute - Policy development</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                      <span>Singapore NUS - Southeast Asia expansion</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                      <span>University of Cape Town - African content localization</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <Card className="bg-gradient-to-r from-[#404040] via-[#353535] to-[#303030] text-white shadow-2xl">
          <CardContent className="p-12 text-center">
            <h2 className="text-3xl font-bold mb-4" data-testid="cta-title">
              Join the Movement for Responsible Innovation
            </h2>
            <p className="text-xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
              The convergence of AI, entertainment, and commerce presents a once-in-a-generation opportunity to 
              address systemic global challenges while building sustainable business value. Partner with us to 
              define the future of responsible technology deployment.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button 
                className="bg-white text-[#404040] px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                data-testid="cta-button-partnership"
              >
                Explore Partnership Opportunities
              </button>
              <button 
                className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-[#404040] transition-colors"
                data-testid="cta-button-demo"
              >
                Request Executive Demo
              </button>
            </div>
            
            <div className="mt-8 pt-8 border-t border-white/20">
              <p className="text-sm opacity-75">
                For press inquiries, executive briefings, or partnership discussions, contact: 
                <br />
                <span className="font-semibold">partnerships@materialized.com</span> | 
                <span className="font-semibold"> +1 (312) 555-0199</span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}