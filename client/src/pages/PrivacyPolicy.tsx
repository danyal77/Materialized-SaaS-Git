import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Eye, Database, Globe, Video, Users, Lock, AlertTriangle } from "lucide-react";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-section p-6">
      <div className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl lg:text-5xl font-black text-black mb-4" data-testid="page-title">
            Privacy Policy
          </h1>
          <p className="text-lg text-gray-700 max-w-2xl mx-auto">
            Your privacy is fundamental to our mission. This policy outlines how we collect, 
            use, and protect your information while building the future of ethical commerce.
          </p>
          <div className="text-sm text-gray-600 mt-4">
            <strong>Last Updated:</strong> January 15, 2025
          </div>
        </div>

        {/* Overview */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Shield className="w-6 h-6 text-[#404040]" />
              Privacy Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-700">
            <p className="text-lg mb-4">
              Materialized Inc. ("we," "us," or "our") respects your privacy and is committed to protecting 
              your personal information. This Privacy Policy explains how we collect, use, share, and safeguard 
              your information when you use our video commerce platform.
            </p>
            <p>
              Our platform connects content creators, ethical brands, and conscious consumers through AI-powered 
              video experiences. This policy covers all interactions with our services, including video uploads, 
              product recognition, affiliate relationships, and commerce activities.
            </p>
          </CardContent>
        </Card>

        {/* Information We Collect */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Database className="w-6 h-6 text-[#404040]" />
              Information We Collect
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-black mb-3">Personal Information</h4>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Account details (name, email, username, profile information)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Payment information (processed securely through Stripe)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Business verification documents (for brand partners)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Communication preferences and contact information</span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Usage Information</h4>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Video viewing patterns and engagement metrics</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Product interaction data and purchase behaviors</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Platform navigation and feature usage analytics</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Device information and technical specifications</span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Content Data</h4>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Uploaded videos and associated metadata</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>AI-generated product recognition data</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>User-generated content and comments</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Product catalog and inventory information</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Third-Party Publishing Section */}
        <Card className="bg-gradient-to-r from-[#404040]/5 to-[#303030]/5 border-[#404040]/20 mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Video className="w-6 h-6 text-[#404040]" />
              Third-Party Publishing of Imported Video Assets
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6" data-testid="third-party-publishing">
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-amber-800 mb-2">Important Notice About Video Publishing</h4>
                    <p className="text-amber-700 text-sm">
                      When you upload videos to Materialized, they may be shared in our Global Video Library 
                      for other users to discover and engage with. Please review this section carefully.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Global Video Library Integration</h4>
                <p className="text-gray-700 mb-4">
                  Videos uploaded to your personal library are automatically considered for inclusion in our 
                  Global Video Library, which serves as a discovery platform for conscious consumers and 
                  affiliate partners. This integration is fundamental to our collaborative ecosystem model.
                </p>
                
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h5 className="font-medium text-black mb-2">What This Means:</h5>
                  <ul className="space-y-2 text-gray-700 text-sm">
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                      <span>Your videos become discoverable by other platform users</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                      <span>Affiliate partners may embed your videos on external websites</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                      <span>Product overlays and affiliate links remain connected to your account</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                      <span>Revenue sharing applies to all purchases generated from your content</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Your Rights and Controls</h4>
                <div className="space-y-4">
                  <div>
                    <h5 className="font-medium text-black mb-2">Content Ownership</h5>
                    <p className="text-gray-700 text-sm">
                      You retain full ownership of your video content. Materialized receives a non-exclusive 
                      license to display, distribute, and enable commerce features for your uploaded videos.
                    </p>
                  </div>

                  <div>
                    <h5 className="font-medium text-black mb-2">Removal Rights</h5>
                    <p className="text-gray-700 text-sm mb-2">
                      You can remove your videos from the Global Video Library at any time through your 
                      dashboard settings. Removal process:
                    </p>
                    <ol className="list-decimal list-inside space-y-1 text-gray-700 text-sm ml-4">
                      <li>Navigate to Video Library → Global Publishing Settings</li>
                      <li>Toggle off "Include in Global Library" for specific videos</li>
                      <li>Changes take effect within 24 hours across all platforms</li>
                      <li>Existing embedded videos will display a "Content No Longer Available" message</li>
                    </ol>
                  </div>

                  <div>
                    <h5 className="font-medium text-black mb-2">Revenue Protection</h5>
                    <p className="text-gray-700 text-sm">
                      Even when videos are embedded on third-party sites, all commerce activities 
                      (product clicks, purchases, affiliate commissions) are tracked and attributed 
                      to your account. You continue to earn revenue from your content regardless of where it's displayed.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Third-Party Platform Policies</h4>
                <p className="text-gray-700 text-sm mb-3">
                  When your videos are embedded on external websites through our affiliate network, 
                  they remain subject to our platform's ethical sourcing and content standards. 
                  Third-party sites must comply with:
                </p>
                <ul className="space-y-2 text-gray-700 text-sm">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Prohibition of misleading or deceptive placement</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Maintenance of original product attribution and pricing</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Compliance with ethical sourcing verification requirements</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Proper disclosure of affiliate relationships</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* How We Use Information */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Eye className="w-6 h-6 text-[#404040]" />
              How We Use Your Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-black mb-3">Platform Operations</h4>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Provide video hosting, AI product recognition, and commerce features</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Process payments and calculate affiliate commissions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Verify ethical sourcing credentials for brand partners</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Maintain account security and prevent fraud</span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Personalization & Analytics</h4>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Curate personalized product recommendations and video content</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Generate performance analytics for creators and brands</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Improve AI algorithms and platform functionality</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Conduct research on ethical commerce trends</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Information Sharing */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Users className="w-6 h-6 text-[#404040]" />
              Information Sharing
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-black mb-3">With Your Consent</h4>
                <p className="text-gray-700 mb-3">
                  We share information when you explicitly consent, such as:
                </p>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Connecting your social media accounts for content distribution</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Sharing performance metrics with brand partners you collaborate with</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Enabling third-party integrations you authorize</span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Service Providers</h4>
                <p className="text-gray-700 mb-3">
                  We work with trusted service providers who help us operate our platform:
                </p>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Cloud hosting providers (AWS, Google Cloud) for infrastructure</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Payment processors (Stripe) for financial transactions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>AI/ML services for product recognition and content analysis</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Analytics platforms for performance measurement</span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Legal Requirements</h4>
                <p className="text-gray-700">
                  We may disclose information when required by law, to protect our rights or safety, 
                  or in connection with legal proceedings. We will notify you of such disclosures 
                  unless prohibited by law.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Security */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Lock className="w-6 h-6 text-[#404040]" />
              Data Security & Retention
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-black mb-3">Security Measures</h4>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>End-to-end encryption for all data transmission</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Regular security audits and penetration testing</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Multi-factor authentication for all accounts</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>SOC 2 Type II compliance for data handling</span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Data Retention</h4>
                <p className="text-gray-700 mb-3">
                  We retain your information for as long as necessary to provide our services and comply 
                  with legal obligations:
                </p>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Account information: Until account deletion + 90 days</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Video content: Until removal from platform + 30 days</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Financial records: 7 years for tax and legal compliance</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Analytics data: Aggregated and anonymized after 2 years</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Your Rights */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Globe className="w-6 h-6 text-[#404040]" />
              Your Rights & Choices
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-black mb-3">Access & Control</h4>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span><strong>Access:</strong> Request copies of your personal information</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span><strong>Correction:</strong> Update or correct inaccurate information</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span><strong>Deletion:</strong> Request deletion of your personal information</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span><strong>Portability:</strong> Export your data in a machine-readable format</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span><strong>Opt-out:</strong> Withdraw consent for specific data processing</span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Marketing Communications</h4>
                <p className="text-gray-700 mb-3">
                  You can control marketing communications through:
                </p>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Email unsubscribe links in all marketing emails</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Account settings → Communication Preferences</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Contacting our support team directly</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="bg-section-contrast">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Shield className="w-6 h-6 text-[#404040]" />
              Contact Us
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-700">
            <p className="mb-4">
              If you have questions about this Privacy Policy or want to exercise your privacy rights, 
              please contact us:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-black mb-2">Privacy Officer</h4>
                <p className="text-sm text-gray-700">
                  <strong>Email:</strong> privacy@materialized.com<br />
                  <strong>Address:</strong> Materialized Inc.<br />
                  123 Ethical Commerce Blvd<br />
                  San Francisco, CA 94105
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-black mb-2">Response Times</h4>
                <p className="text-sm text-gray-700">
                  <strong>Data requests:</strong> 30 days<br />
                  <strong>Privacy questions:</strong> 5 business days<br />
                  <strong>Urgent security matters:</strong> 24 hours<br />
                  <strong>EU residents:</strong> GDPR compliance timeframes
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}