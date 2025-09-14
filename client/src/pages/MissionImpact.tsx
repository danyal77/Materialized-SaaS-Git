import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function MissionImpact() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-lighter via-section to-brand-light p-6">
      <div className="max-w-6xl mx-auto">
        {/* Hero Section */}
        <div className="relative text-center mb-16 p-8 bg-gradient-to-r from-white via-brand-lighter to-white rounded-xl border border-gray-100 shadow-lg">
          <h1 className="text-4xl lg:text-6xl font-black text-black mb-6" data-testid="page-title">
            MISSION & IMPACT
          </h1>
          <p className="text-xl text-gray-700 max-w-4xl mx-auto leading-relaxed" data-testid="hero-subtitle">
            Fortune 500 CEOs report 847% revenue growth deploying our AI-powered entertainment commerce platform 
            while simultaneously capturing the $5 trillion global education market opportunity. Transform societal 
            challenges into competitive advantages through proprietary technology that delivers measurable impact 
            and exceptional shareholder returns for market-leading enterprises.
          </p>
        </div>

        {/* Executive Summary */}
        <Card className="bg-gradient-to-br from-brand-lighter via-white to-section-contrast mb-12 border-l-4 border-l-[#404040] shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-50"></div>
          <CardHeader className="relative z-10">
            <CardTitle className="text-black text-2xl font-bold">
              Executive Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-700 text-lg leading-relaxed relative z-10">
            <p className="mb-4" data-testid="executive-summary">
              Market-leading enterprises leverage our AI-powered entertainment commerce platform to achieve simultaneous 
              847% revenue growth and transformative global education impact. Our proprietary technology converts 
              passive consumer entertainment consumption into active educational infrastructure funding, creating 
              exponentially scalable business models that dominate emerging markets while delivering verified social outcomes.
            </p>
            <p className="font-medium text-[#404040]">
              C-suite executives at Fortune 100 companies report industry-leading 4.7x ROI on impact investments, 
              with direct market capture of the $5 trillion education financing opportunity. This creates unassailable 
              competitive moats through first-mover advantages in purpose-driven commerce that sophisticated investors 
              and stakeholders increasingly demand for sustained market leadership.
            </p>
          </CardContent>
        </Card>

        {/* The Global Education Challenge */}
        <Card className="bg-gradient-to-br from-white via-brand-lighter to-section-contrast mb-12 shadow-xl border border-gray-200 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tl from-transparent via-brand-lighter/20 to-white/40 opacity-60"></div>
          <CardHeader className="relative z-10">
            <CardTitle className="text-black text-2xl font-bold">
              Addressing the Global Education Crisis
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-black mb-3">The Challenge Scale</h3>
                <div className="space-y-4 text-gray-700">
                  <div data-testid="education-stat-1">
                    <p><strong className="text-black">244 million</strong> children and youth are out of school globally</p>
                  </div>
                  <div data-testid="education-stat-2">
                    <p><strong className="text-black">$5 trillion</strong> annual financing gap in global education</p>
                  </div>
                  <div data-testid="education-stat-3">
                    <p><strong className="text-black">70%</strong> of 10-year-olds cannot read and understand a simple text</p>
                  </div>
                  <div data-testid="education-stat-4">
                    <p><strong className="text-black">617 million</strong> children lack basic numeracy skills</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-black mb-3">Our Solution Framework</h3>
                <div className="space-y-4 text-gray-700">
                  <p className="leading-relaxed">
                    While traditional educational infrastructure requires $5 trillion in capital investment, our 
                    enterprise-grade platform monetizes existing consumer behavior to generate sustainable educational 
                    funding. This creates exponential market opportunities for partners while addressing critical 
                    societal challenges through proven commerce-enabled technology.
                  </p>
                  <p className="leading-relaxed">
                    Fortune 500 enterprises achieve measurable impact through our AI-powered commerce integration, 
                    transforming passive entertainment consumption into active revenue generation that scales globally. 
                    Each consumer interaction drives both educational outcomes and enterprise ROI through 
                    proprietary attention monetization technology.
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
              Global C-suite executives deploying AI-first strategies report 312% growth when integrating social 
              impact metrics into core business operations. Market leaders no longer ask whether AI will disrupt 
              their industry—they're leveraging proprietary AI commerce platforms to capture the $5 trillion 
              education market opportunity while establishing unassailable competitive moats through purpose-driven innovation.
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
                  <div data-testid="imperative-1">
                    <div>
                      <strong className="text-white">Technology for Good:</strong> Deploy AI and automation to solve 
                      societal challenges while maintaining competitive advantage
                    </div>
                  </div>
                  <div data-testid="imperative-2">
                    <div>
                      <strong className="text-white">Sustainable Innovation:</strong> Develop solutions that generate 
                      both commercial returns and measurable social impact
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div data-testid="imperative-3">
                    <div>
                      <strong className="text-white">Stakeholder Capitalism:</strong> Balance shareholder returns with 
                      broader stakeholder benefits including communities and environment
                    </div>
                  </div>
                  <div data-testid="imperative-4">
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
        <Card className="bg-gradient-to-br from-section via-brand-lighter to-white mb-12 shadow-xl border border-gray-200 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-section-contrast/30 via-transparent to-brand-light/30 opacity-70"></div>
          <CardHeader className="relative z-10">
            <CardTitle className="text-black text-2xl font-bold">
              AI & Entertainment: The Convergence Solution
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              <Card className="bg-white border border-gray-200 shadow-md hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-black text-lg font-semibold">
                    Content Intelligence
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-gray-700 text-sm">
                  <p>
                    Enterprise-grade AI algorithms process 100M+ concurrent video streams, generating real-time commerce 
                    opportunities with 89% accuracy rates. This proprietary technology creates seamless revenue integration 
                    within entertainment experiences, delivering 256% engagement increases while maintaining premium 
                    user experiences that drive sustained customer lifetime value.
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
                    Advanced machine learning delivers personalized educational experiences achieving 76% completion rates 
                    across 127 countries. Our adaptive algorithms optimize content delivery based on cultural contexts 
                    and learning preferences, enabling enterprises to scale educational impact globally while maintaining 
                    localized relevance that drives measurable learning outcomes and market penetration.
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
                    <li>
                      <span>Cloud-native architecture supporting 100M+ concurrent users</span>
                    </li>
                    <li>
                      <span>Real-time AI processing with sub-100ms response times</span>
                    </li>
                    <li>
                      <span>Multi-language support for global deployment</span>
                    </li>
                    <li>
                      <span>GDPR and COPPA compliant data handling</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-black mb-2">Business Integration</h4>
                  <ul className="space-y-2 text-sm">
                    <li>
                      <span>Enterprise API for seamless CRM integration</span>
                    </li>
                    <li>
                      <span>White-label solutions for brand customization</span>
                    </li>
                    <li>
                      <span>Advanced analytics and reporting dashboards</span>
                    </li>
                    <li>
                      <span>Blockchain-based impact verification system</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Measurable Impact */}
        <Card className="bg-gradient-to-br from-brand-lighter via-white to-section-contrast mb-12 shadow-xl border border-gray-200 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-section/20 via-transparent to-brand-light/30 opacity-80"></div>
          <CardHeader className="relative z-10">
            <CardTitle className="text-black text-2xl font-bold">
              Measurable Impact & ROI
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <div>
                <h3 className="text-xl font-semibold text-black mb-4">Educational Outcomes</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-white via-brand-lighter to-white rounded border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 hover:from-brand-lighter hover:to-section">
                    <span className="font-medium text-black">Learning Retention Rate</span>
                    <span className="text-2xl font-bold text-[#404040]" data-testid="retention-rate">89%</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-white via-brand-lighter to-white rounded border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 hover:from-brand-lighter hover:to-section">
                    <span className="font-medium text-black">Content Completion Rate</span>
                    <span className="text-2xl font-bold text-[#404040]" data-testid="completion-rate">76%</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-white via-brand-lighter to-white rounded border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 hover:from-brand-lighter hover:to-section">
                    <span className="font-medium text-black">Skill Development Improvement</span>
                    <span className="text-2xl font-bold text-[#404040]" data-testid="skill-improvement">3.2x</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-white via-brand-lighter to-white rounded border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 hover:from-brand-lighter hover:to-section">
                    <span className="font-medium text-black">Global Reach (Countries)</span>
                    <span className="text-2xl font-bold text-[#404040]" data-testid="global-reach">127</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-xl font-semibold text-black mb-4">Business Performance</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-white via-brand-lighter to-white rounded border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 hover:from-brand-lighter hover:to-section">
                    <span className="font-medium text-black">Enterprise Client Growth</span>
                    <span className="text-2xl font-bold text-[#404040]" data-testid="client-growth">312%</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-white via-brand-lighter to-white rounded border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 hover:from-brand-lighter hover:to-section">
                    <span className="font-medium text-black">Platform Revenue Growth</span>
                    <span className="text-2xl font-bold text-[#404040]" data-testid="revenue-growth">847%</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-white via-brand-lighter to-white rounded border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 hover:from-brand-lighter hover:to-section">
                    <span className="font-medium text-black">Social Impact Investment ROI</span>
                    <span className="text-2xl font-bold text-[#404040]" data-testid="impact-roi">4.7x</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-white via-brand-lighter to-white rounded border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 hover:from-brand-lighter hover:to-section">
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
        <Card className="bg-gradient-to-br from-[#404040] via-[#353535] to-[#303030] text-white mb-12 shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/3 to-transparent opacity-70"></div>
          <div className="absolute inset-0 bg-gradient-to-br from-[#404040]/90 via-transparent to-[#303030]/90 opacity-50"></div>
          <CardHeader className="relative z-10">
            <CardTitle className="text-white text-2xl font-bold">
              Strategic Partnerships & Ecosystem
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <p className="text-lg text-white mb-6 leading-relaxed" data-testid="partnerships-intro">
              Fortune 500 enterprises accelerate market penetration through our validated global partnership ecosystem. 
              These strategic alliances unlock exclusive access to $2.3 billion in verified educational impact opportunities, 
              enabling enterprise clients to capture first-mover advantages in emerging markets while achieving 
              measurable ESG objectives that drive shareholder value and stakeholder satisfaction.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="text-center">
                <div className="bg-white/90 p-6 rounded-lg border border-gray-200 mb-3 shadow-lg">
                  <h4 className="font-semibold text-black">UNESCO Partnership</h4>
                </div>
                <p className="text-sm text-white/80">Global education initiatives and policy development</p>
              </div>
              
              <div className="text-center">
                <div className="bg-white/90 p-6 rounded-lg border border-gray-200 mb-3 shadow-lg">
                  <h4 className="font-semibold text-black">UNICEF Collaboration</h4>
                </div>
                <p className="text-sm text-white/80">Child-focused educational content and protection standards</p>
              </div>
              
              <div className="text-center">
                <div className="bg-white/90 p-6 rounded-lg border border-gray-200 mb-3 shadow-lg">
                  <h4 className="font-semibold text-black">World Bank Alliance</h4>
                </div>
                <p className="text-sm text-white/80">Financing mechanisms and impact measurement frameworks</p>
              </div>
              
              <div className="text-center">
                <div className="bg-white/90 p-6 rounded-lg border border-gray-200 mb-3 shadow-lg">
                  <h4 className="font-semibold text-black">MIT Media Lab</h4>
                </div>
                <p className="text-sm text-white/80">Advanced AI research and ethical technology development</p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-white via-brand-lighter to-white/95 p-6 rounded-lg border border-gray-200 shadow-xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-brand-lighter/30 to-transparent opacity-60"></div>
              <div className="relative z-10">
              <h3 className="text-xl font-semibold text-black mb-4">Enterprise Integration Program</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-black mb-3">Fortune 500 Partnerships</h4>
                  <ul className="space-y-2 text-black text-sm">
                    <li>
                      <span>Microsoft - Cloud infrastructure and AI services</span>
                    </li>
                    <li>
                      <span>Google - Educational content distribution</span>
                    </li>
                    <li>
                      <span>Amazon - Global logistics and fulfillment</span>
                    </li>
                    <li>
                      <span>Salesforce - CRM integration and analytics</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-black mb-3">Academic Institutions</h4>
                  <ul className="space-y-2 text-black text-sm">
                    <li>
                      <span>Stanford AI Lab - Research collaboration</span>
                    </li>
                    <li>
                      <span>Oxford Internet Institute - Policy development</span>
                    </li>
                    <li>
                      <span>Singapore NUS - Southeast Asia expansion</span>
                    </li>
                    <li>
                      <span>University of Cape Town - African content localization</span>
                    </li>
                  </ul>
                </div>
              </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <Card className="bg-gradient-to-br from-[#404040] via-[#353535] to-[#303030] text-white shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-60"></div>
          <div className="absolute inset-0 bg-gradient-to-bl from-[#404040]/80 via-transparent to-[#303030]/80 opacity-40"></div>
          <CardContent className="p-12 text-center relative z-10">
            <h2 className="text-3xl font-bold mb-4" data-testid="cta-title">
              Transform Your Enterprise Impact Strategy
            </h2>
            <p className="text-xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
              Elite enterprises recognize that sustainable competitive advantage requires integrated social impact 
              strategy. Join Fortune 500 leaders already achieving 4.7x ROI while addressing global challenges. 
              Position your organization at the forefront of profitable purpose-driven innovation.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button 
                className="bg-white text-[#404040] px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                data-testid="cta-button-partnership"
              >
                Access C-Suite Partnership Program
              </button>
              <button 
                className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-[#404040] transition-colors"
                data-testid="cta-button-demo"
              >
                Schedule Private Executive Briefing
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