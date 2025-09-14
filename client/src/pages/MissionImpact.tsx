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
            Our mission is to revolutionize how entertainment and education intersect through innovative AI technology. 
            We're building a platform that transforms passive content consumption into active learning experiences, 
            while creating sustainable pathways for funding global education initiatives through commerce integration.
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
              Our platform represents a new approach to addressing educational inequality through innovative technology 
              integration. By connecting entertainment content with learning opportunities, we're developing solutions 
              that can generate sustainable funding streams for educational initiatives while creating engaging 
              experiences for users worldwide.
            </p>
            <p className="font-medium text-[#404040]">
              The global education funding gap represents one of the most significant challenges of our time. 
              Our technology explores new models for addressing this challenge through purpose-driven commerce 
              that aligns business sustainability with social impact. We're committed to transparent measurement 
              and authentic progress toward meaningful educational outcomes.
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
              Modern enterprises are increasingly recognizing the importance of integrating social impact into 
              their core business strategies. As AI technology continues to evolve, organizations have an opportunity 
              to deploy these tools responsibly, addressing societal challenges while building sustainable business 
              models that benefit both stakeholders and communities.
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
                    Our AI technology analyzes video content to identify natural commerce opportunities within 
                    entertainment experiences. The system learns from user preferences and viewing patterns to 
                    suggest relevant products and educational content, creating seamless integration without 
                    disrupting the viewing experience.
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
                    Our adaptive learning technology personalizes educational content based on individual learning 
                    styles and preferences. The system adjusts difficulty levels, presentation formats, and 
                    cultural context to create more engaging educational experiences that respect diverse 
                    learning approaches and cultural backgrounds.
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
                      <span>Scalable cloud-native architecture designed for global reach</span>
                    </li>
                    <li>
                      <span>Real-time AI processing for responsive user experiences</span>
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

        {/* Our Vision & Goals */}
        <Card className="bg-gradient-to-br from-brand-lighter via-white to-section-contrast mb-12 shadow-xl border border-gray-200 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-section/20 via-transparent to-brand-light/30 opacity-80"></div>
          <CardHeader className="relative z-10">
            <CardTitle className="text-black text-2xl font-bold">
              Our Vision & Development Goals
            </CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <div>
                <h3 className="text-xl font-semibold text-black mb-4">Educational Focus Areas</h3>
                <div className="space-y-4">
                  <div className="p-4 bg-gradient-to-r from-white via-brand-lighter to-white rounded border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 hover:from-brand-lighter hover:to-section">
                    <div className="font-medium text-black mb-2" data-testid="retention-rate">Personalized Learning</div>
                    <div className="text-sm text-gray-700">Developing adaptive content that adjusts to individual learning styles and preferences</div>
                  </div>
                  <div className="p-4 bg-gradient-to-r from-white via-brand-lighter to-white rounded border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 hover:from-brand-lighter hover:to-section">
                    <div className="font-medium text-black mb-2" data-testid="completion-rate">Engaging Content</div>
                    <div className="text-sm text-gray-700">Creating interactive experiences that maintain learner interest and motivation</div>
                  </div>
                  <div className="p-4 bg-gradient-to-r from-white via-brand-lighter to-white rounded border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 hover:from-brand-lighter hover:to-section">
                    <div className="font-medium text-black mb-2" data-testid="skill-improvement">Skill Development</div>
                    <div className="text-sm text-gray-700">Building practical capabilities that learners can apply in real-world situations</div>
                  </div>
                  <div className="p-4 bg-gradient-to-r from-white via-brand-lighter to-white rounded border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 hover:from-brand-lighter hover:to-section">
                    <div className="font-medium text-black mb-2" data-testid="global-reach">Global Accessibility</div>
                    <div className="text-sm text-gray-700">Designing inclusive technology that works across diverse cultures and contexts</div>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-xl font-semibold text-black mb-4">Platform Development</h3>
                <div className="space-y-4">
                  <div className="p-4 bg-gradient-to-r from-white via-brand-lighter to-white rounded border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 hover:from-brand-lighter hover:to-section">
                    <div className="font-medium text-black mb-2" data-testid="client-growth">Technology Innovation</div>
                    <div className="text-sm text-gray-700">Advancing AI capabilities for seamless entertainment-education integration</div>
                  </div>
                  <div className="p-4 bg-gradient-to-r from-white via-brand-lighter to-white rounded border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 hover:from-brand-lighter hover:to-section">
                    <div className="font-medium text-black mb-2" data-testid="revenue-growth">Sustainable Business Model</div>
                    <div className="text-sm text-gray-700">Building financially viable solutions that support long-term educational impact</div>
                  </div>
                  <div className="p-4 bg-gradient-to-r from-white via-brand-lighter to-white rounded border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 hover:from-brand-lighter hover:to-section">
                    <div className="font-medium text-black mb-2" data-testid="impact-roi">Community Partnerships</div>
                    <div className="text-sm text-gray-700">Collaborating with educational organizations and communities worldwide</div>
                  </div>
                  <div className="p-4 bg-gradient-to-r from-white via-brand-lighter to-white rounded border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 hover:from-brand-lighter hover:to-section">
                    <div className="font-medium text-black mb-2" data-testid="engagement-increase">User Experience</div>
                    <div className="text-sm text-gray-700">Creating intuitive, accessible interfaces that serve diverse user needs</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-[#404040] to-[#303030] text-white p-8 rounded-lg">
              <h3 className="text-2xl font-bold mb-4">Our Commitment to Impact</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                <div>
                  <div className="text-lg font-bold mb-2" data-testid="economic-impact-education">Educational Access</div>
                  <div className="text-sm opacity-90">Working to make quality education more accessible worldwide</div>
                </div>
                <div>
                  <div className="text-lg font-bold mb-2" data-testid="economic-impact-commerce">Innovative Technology</div>
                  <div className="text-sm opacity-90">Developing AI solutions that serve educational and social good</div>
                </div>
                <div>
                  <div className="text-lg font-bold mb-2" data-testid="economic-impact-communities">Community Impact</div>
                  <div className="text-sm opacity-90">Building partnerships that create lasting positive change</div>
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
              We believe in the power of collaboration to address global educational challenges. Our approach focuses 
              on building meaningful partnerships with organizations that share our commitment to making quality education 
              more accessible through innovative technology solutions.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="text-center">
                <div className="bg-white/90 p-6 rounded-lg border border-gray-200 mb-3 shadow-lg">
                  <h4 className="font-semibold text-black">Educational Organizations</h4>
                </div>
                <p className="text-sm text-white/80">Collaborating with institutions focused on global education access</p>
              </div>
              
              <div className="text-center">
                <div className="bg-white/90 p-6 rounded-lg border border-gray-200 mb-3 shadow-lg">
                  <h4 className="font-semibold text-black">Technology Partners</h4>
                </div>
                <p className="text-sm text-white/80">Working with AI and cloud infrastructure providers</p>
              </div>
              
              <div className="text-center">
                <div className="bg-white/90 p-6 rounded-lg border border-gray-200 mb-3 shadow-lg">
                  <h4 className="font-semibold text-black">Community Leaders</h4>
                </div>
                <p className="text-sm text-white/80">Engaging with local communities to understand educational needs</p>
              </div>
              
              <div className="text-center">
                <div className="bg-white/90 p-6 rounded-lg border border-gray-200 mb-3 shadow-lg">
                  <h4 className="font-semibold text-black">Research Institutions</h4>
                </div>
                <p className="text-sm text-white/80">Advancing responsible AI development for social good</p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-white via-brand-lighter to-white/95 p-6 rounded-lg border border-gray-200 shadow-xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-brand-lighter/30 to-transparent opacity-60"></div>
              <div className="relative z-10">
              <h3 className="text-xl font-semibold text-black mb-4">Collaboration Framework</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-black mb-3">Technology Development</h4>
                  <ul className="space-y-2 text-black text-sm">
                    <li>
                      <span>Cloud infrastructure and scalability solutions</span>
                    </li>
                    <li>
                      <span>AI research and ethical technology development</span>
                    </li>
                    <li>
                      <span>Content delivery and distribution systems</span>
                    </li>
                    <li>
                      <span>Data analytics and learning measurement tools</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-black mb-3">Educational Impact</h4>
                  <ul className="space-y-2 text-black text-sm">
                    <li>
                      <span>Curriculum development and pedagogical research</span>
                    </li>
                    <li>
                      <span>Cultural adaptation and localization studies</span>
                    </li>
                    <li>
                      <span>Learning outcome measurement and assessment</span>
                    </li>
                    <li>
                      <span>Community engagement and feedback integration</span>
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
              Join Our Mission to Transform Education
            </h2>
            <p className="text-xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
              We invite forward-thinking organizations to explore how AI technology can be leveraged for social good. 
              Together, we can develop innovative solutions that address global educational challenges while building 
              sustainable business models that benefit communities worldwide.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button 
                className="bg-white text-[#404040] px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                data-testid="cta-button-partnership"
              >
                Learn About Partnership Opportunities
              </button>
              <button 
                className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-[#404040] transition-colors"
                data-testid="cta-button-demo"
              >
                Schedule a Platform Demo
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