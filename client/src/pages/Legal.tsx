import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Scale, FileText, Shield, AlertTriangle, Gavel, Globe, Users, Building } from "lucide-react";

export default function Legal() {
  return (
    <div className="min-h-screen bg-section p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Padding */}
        <div className="h-8"></div>
        
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl lg:text-5xl font-black text-black mb-4" data-testid="page-title">
            Legal Information
          </h1>
          <p className="text-lg text-gray-700 max-w-2xl mx-auto">
            Important legal terms, conditions, and compliance information for using the Materialized platform.
          </p>
          <div className="text-sm text-gray-600 mt-4">
            <strong>Last Updated:</strong> January 15, 2025
          </div>
        </div>

        {/* Terms of Service */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <FileText className="w-6 h-6 text-[#404040]" />
              Terms of Service
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-black mb-3">Agreement to Terms</h4>
                <p className="text-gray-700 mb-4">
                  By accessing or using the Materialized platform, you agree to be bound by these Terms of Service 
                  and all applicable laws and regulations. If you do not agree with any of these terms, you are 
                  prohibited from using or accessing this platform.
                </p>
                <p className="text-gray-700">
                  These terms apply to all users of the platform, including but not limited to content creators, 
                  brands, publishers, and consumers who interact with our video commerce ecosystem.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Platform Services</h4>
                <p className="text-gray-700 mb-3">
                  Materialized provides a video commerce platform that includes:
                </p>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>AI-powered product recognition and video analysis</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Video hosting and global distribution network</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>E-commerce integration and affiliate management</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Ethical sourcing verification and compliance monitoring</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Analytics and performance reporting tools</span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">User Responsibilities</h4>
                <p className="text-gray-700 mb-3">
                  All users are responsible for:
                </p>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Providing accurate and up-to-date information</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Maintaining the security of their account credentials</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Complying with all applicable laws and regulations</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Respecting intellectual property rights</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Adhering to platform community standards</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Intellectual Property */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Shield className="w-6 h-6 text-[#404040]" />
              Intellectual Property Rights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-black mb-3">Platform Ownership</h4>
                <p className="text-gray-700 mb-4">
                  The Materialized platform, including but not limited to its design, functionality, 
                  AI algorithms, source code, and branding, is owned by Materialized Inc. and protected 
                  by copyright, trademark, patent, and other intellectual property laws.
                </p>
                <p className="text-gray-700">
                  Users are granted a limited, non-exclusive, non-transferable license to use the 
                  platform solely for its intended purposes as outlined in these terms.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">User Content Rights</h4>
                <p className="text-gray-700 mb-4">
                  Users retain ownership of content they upload to the platform. By uploading content, 
                  users grant Materialized a worldwide, non-exclusive, royalty-free license to use, 
                  display, reproduce, modify, and distribute the content as necessary to provide platform services.
                </p>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h5 className="font-medium text-black mb-2">This License Includes:</h5>
                  <ul className="space-y-1 text-gray-700 text-sm">
                    <li>• Video hosting and distribution through our network</li>
                    <li>• AI processing for product recognition and analysis</li>
                    <li>• Global Video Library integration for discovery</li>
                    <li>• Third-party embedding through affiliate partners</li>
                    <li>• Creating thumbnails, previews, and promotional materials</li>
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Copyright Protection</h4>
                <p className="text-gray-700 mb-3">
                  We respect intellectual property rights and expect users to do the same. Users must not upload:
                </p>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Content that infringes copyright, trademark, or other IP rights</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Unauthorized recordings of copyrighted material</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Content featuring products without proper authorization</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Material that violates privacy rights or publicity rights</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Liability and Disclaimers */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-[#404040]" />
              Liability & Disclaimers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-black mb-3">Service Availability</h4>
                <p className="text-gray-700 mb-4">
                  While we strive to maintain 99.9% uptime, the platform is provided "as is" and "as available." 
                  We do not guarantee uninterrupted or error-free service, and may temporarily suspend services 
                  for maintenance, updates, or security purposes.
                </p>
                <p className="text-gray-700">
                  Users acknowledge that platform availability may be affected by factors beyond our control, 
                  including but not limited to internet connectivity, third-party services, and force majeure events.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Limitation of Liability</h4>
                <p className="text-gray-700 mb-4">
                  To the maximum extent permitted by law, Materialized Inc. shall not be liable for any indirect, 
                  incidental, special, consequential, or punitive damages, including but not limited to loss of 
                  profits, data, use, or goodwill, whether arising from contract, tort, or otherwise.
                </p>
                <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
                  <p className="text-amber-800 text-sm">
                    <strong>Important:</strong> Our total liability for any claim arising out of or relating to 
                    these terms or the platform shall not exceed the amount paid by the user to Materialized 
                    in the twelve (12) months preceding the claim.
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Third-Party Content & Links</h4>
                <p className="text-gray-700 mb-3">
                  The platform may contain links to third-party websites, services, or content. We do not 
                  control or endorse such third-party content and are not responsible for:
                </p>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>The accuracy, legality, or appropriateness of third-party content</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Third-party privacy practices or data handling</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Product quality, fulfillment, or customer service from external retailers</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Damages arising from interactions with third-party services</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Ethical Sourcing Compliance */}
        <Card className="bg-gradient-to-r from-[#404040]/5 to-[#303030]/5 border-[#404040]/20 mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Scale className="w-6 h-6 text-[#404040]" />
              Ethical Sourcing & Compliance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6" data-testid="ethical-compliance">
              <div>
                <h4 className="font-semibold text-black mb-3">Mandatory Verification</h4>
                <p className="text-gray-700 mb-4">
                  All brands participating in the Materialized platform must complete our ethical sourcing 
                  verification process. This includes documentation of:
                </p>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Supply chain transparency and traceability</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Fair labor practices and working conditions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Environmental sustainability certifications</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Compliance with international trade and labor standards</span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Ongoing Monitoring</h4>
                <p className="text-gray-700 mb-4">
                  Brand verification is not a one-time process. We conduct ongoing monitoring and 
                  periodic re-verification to ensure continued compliance with ethical standards.
                </p>
                <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                  <p className="text-green-800 text-sm">
                    <strong>Transparency Commitment:</strong> Verification status and compliance 
                    reports are available to all platform users, ensuring transparency in our 
                    ethical sourcing standards.
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Compliance Violations</h4>
                <p className="text-gray-700 mb-3">
                  Brands found to be in violation of ethical sourcing requirements may face:
                </p>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Immediate suspension from the platform</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Removal of all product listings and video associations</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Notification to affected creators and consumers</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Permanent ban for repeated or severe violations</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Dispute Resolution */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Gavel className="w-6 h-6 text-[#404040]" />
              Dispute Resolution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-black mb-3">Internal Resolution Process</h4>
                <p className="text-gray-700 mb-4">
                  We encourage users to resolve disputes through our internal process before pursuing 
                  external legal remedies. Our dispute resolution includes:
                </p>
                <ol className="list-decimal list-inside space-y-2 text-gray-700 ml-4">
                  <li>Direct communication with our support team</li>
                  <li>Escalation to our legal and compliance department</li>
                  <li>Mediation through our ethics review board</li>
                  <li>Final determination by senior management</li>
                </ol>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Arbitration Agreement</h4>
                <p className="text-gray-700 mb-4">
                  For disputes that cannot be resolved through our internal process, users agree to 
                  binding arbitration administered by the American Arbitration Association (AAA) 
                  under its Commercial Arbitration Rules.
                </p>
                <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                  <p className="text-blue-800 text-sm">
                    <strong>Class Action Waiver:</strong> Users agree to pursue claims individually 
                    and waive the right to participate in class action lawsuits or collective arbitrations.
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Governing Law</h4>
                <p className="text-gray-700">
                  These terms are governed by the laws of the State of California, United States, 
                  without regard to its conflict of law provisions. Any arbitration or legal proceedings 
                  shall take place in San Francisco County, California.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Regulatory Compliance */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Building className="w-6 h-6 text-[#404040]" />
              Regulatory Compliance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-black mb-3">Data Protection Compliance</h4>
                <p className="text-gray-700 mb-3">
                  We comply with applicable data protection regulations including:
                </p>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>General Data Protection Regulation (GDPR) for EU users</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>California Consumer Privacy Act (CCPA) for California residents</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Personal Information Protection and Electronic Documents Act (PIPEDA) for Canadian users</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Other applicable regional data protection laws</span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Financial Regulations</h4>
                <p className="text-gray-700 mb-3">
                  Our payment processing and affiliate commission systems comply with:
                </p>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Payment Card Industry Data Security Standard (PCI DSS)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Anti-Money Laundering (AML) regulations</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Know Your Customer (KYC) requirements</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>International tax reporting obligations</span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-black mb-3">Advertising Standards</h4>
                <p className="text-gray-700 mb-3">
                  All promotional content on our platform adheres to:
                </p>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Federal Trade Commission (FTC) guidelines for endorsements and advertising</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Clear disclosure of affiliate relationships and sponsored content</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>Truth in advertising standards and claim substantiation</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-[#404040] rounded-full mt-2 flex-shrink-0"></div>
                    <span>International advertising standards for global content</span>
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
              <Users className="w-6 h-6 text-[#404040]" />
              Legal Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-700">
            <p className="mb-6">
              For legal inquiries, compliance questions, or to report violations, please contact our legal department:
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-black mb-3">Legal Department</h4>
                <div className="space-y-2 text-sm">
                  <p><strong>Email:</strong> legal@materialized.com</p>
                  <p><strong>Phone:</strong> +1 (415) 555-0123</p>
                  <p><strong>Address:</strong><br />
                  Materialized Inc.<br />
                  Legal Department<br />
                  123 Ethical Commerce Blvd, Suite 500<br />
                  San Francisco, CA 94105<br />
                  United States</p>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-black mb-3">Specialized Contacts</h4>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="font-medium text-black">Compliance Officer</p>
                    <p>compliance@materialized.com</p>
                  </div>
                  <div>
                    <p className="font-medium text-black">Ethics Violations</p>
                    <p>ethics@materialized.com</p>
                  </div>
                  <div>
                    <p className="font-medium text-black">Copyright Agent</p>
                    <p>copyright@materialized.com</p>
                  </div>
                  <div>
                    <p className="font-medium text-black">Data Protection Officer</p>
                    <p>privacy@materialized.com</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-700">
                <strong>Response Times:</strong> Legal inquiries typically receive responses within 5-10 business days. 
                Urgent compliance matters are prioritized and addressed within 24-48 hours.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}