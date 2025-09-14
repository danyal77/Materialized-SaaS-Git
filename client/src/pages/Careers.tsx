import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Briefcase, MapPin, DollarSign, Users, TrendingUp, X, Camera, ArrowLeft, Upload, Send } from "lucide-react";
import { SiInstagram, SiLinkedin } from "react-icons/si";
import { Link } from "wouter";
import materializedLogoPath from "@assets/Materialized short logo_1757844362772.png";
import bulletPointPath from "@assets/MATERIALIZED bullet points_1757867546253.png";

interface Job {
  id: string;
  title: string;
  department: "Marketing" | "Sales";
  location: string;
  salary: string;
  level: string;
  description: string;
  requirements: string[];
}

const jobListings: Job[] = [
  {
    id: "pr-manager",
    title: "PR Manager",
    department: "Marketing",
    location: "New York/Remote",
    salary: "$72,000",
    level: "Mid-level",
    description: "Lead public relations strategy for Materialized's ethical commerce platform. Manage media relationships, craft compelling brand narratives, and oversee crisis communications while promoting our mission of conscious consumption.",
    requirements: ["3+ years PR experience", "Media relations expertise", "Brand storytelling skills", "Crisis communication experience"]
  },
  {
    id: "b2b-sales-hotels",
    title: "B2B Sales Associate - Hotels",
    department: "Sales",
    location: "United States",
    salary: "$40,000 Base Salary",
    level: "Entry Level",
    description: "Drive sales partnerships with luxury hotels and resort chains. Present our video commerce platform to hospitality decision-makers and help hotels monetize their guest experiences through ethical product placements.",
    requirements: ["1+ years sales experience", "Hospitality industry knowledge", "B2B sales skills", "Travel availability"]
  },
  {
    id: "b2b-sales-beauty",
    title: "B2B Sales Associate - Beauty",
    department: "Sales",
    location: "New York/Remote",
    salary: "$40,000 Base Salary",
    level: "Entry Level",
    description: "Build relationships with ethical beauty brands and cosmetics companies. Onboard new beauty partners to our platform and help them reach conscious consumers through video commerce experiences.",
    requirements: ["1+ years sales experience", "Beauty industry knowledge", "CRM proficiency", "Product presentation skills"]
  },
  {
    id: "b2b-sales-fashion",
    title: "B2B Sales Associate - Fashion",
    department: "Sales",
    location: "New York/Remote",
    salary: "$40,000 Base Salary",
    level: "Entry Level",
    description: "Partner with sustainable fashion brands and luxury designers. Introduce them to our video commerce platform and help them showcase their products through immersive, ethical shopping experiences.",
    requirements: ["1+ years sales experience", "Fashion industry knowledge", "Sustainability awareness", "Relationship building skills"]
  },
  {
    id: "videographer",
    title: "Videographer",
    department: "Marketing",
    location: "Paris",
    salary: "$60,000",
    level: "Mid-level",
    description: "Create stunning video content for luxury brands and fashion events in Paris. Capture product showcases, brand stories, and fashion experiences that align with our ethical commerce mission.",
    requirements: ["3+ years videography experience", "Professional video equipment", "Fashion/luxury brand experience", "French language preferred"]
  },
  {
    id: "email-marketing-coordinator",
    title: "Email Marketing Coordinator",
    department: "Marketing",
    location: "Remote",
    salary: "$4,800 Internship",
    level: "Entry Level",
    description: "Support our email marketing campaigns and customer engagement initiatives. Learn email automation, segmentation strategies, and customer lifecycle marketing while promoting ethical brands.",
    requirements: ["Marketing education/coursework", "Email platform knowledge", "Strong writing skills", "Data analysis interest"]
  },
  {
    id: "volunteer-paris-fashion-week",
    title: "Volunteer - Paris Fashion Week",
    department: "Marketing",
    location: "Paris",
    salary: "$0",
    level: "Entry Level",
    description: "Join our team at Paris Fashion Week to support video content creation and brand partnership activities. Gain valuable experience in luxury fashion marketing and ethical commerce.",
    requirements: ["Passion for fashion", "Available during PFW dates", "Social media skills", "French language helpful"]
  },
  {
    id: "volunteer-nyc-fashion-week",
    title: "Volunteer - New York Fashion Week",
    department: "Marketing",
    location: "New York",
    salary: "$0",
    level: "Entry Level",
    description: "Support our New York Fashion Week initiatives with content creation, event coordination, and brand engagement activities. Perfect opportunity to break into fashion marketing.",
    requirements: ["Fashion industry interest", "Available during NYFW dates", "Event support experience", "NYC-based preferred"]
  },
  {
    id: "community-vip-manager",
    title: "Community & VIP Manager",
    department: "Marketing",
    location: "United States/Remote",
    salary: "$65,000",
    level: "Mid-level",
    description: "Manage our VIP customer relationships and build engaged communities around ethical consumption. Develop loyalty programs, exclusive events, and ambassador initiatives for conscious consumers.",
    requirements: ["3+ years community management", "VIP/luxury experience", "Event planning skills", "Customer relationship management"]
  }
];

const departments = ["Marketing", "Sales"] as const;
const locations = ["All", "Remote", "New York/Remote", "United States", "Paris", "New York", "United States/Remote"];
const levels = ["All", "Entry Level", "Mid-level", "Senior", "Executive"];
const salaryRanges = ["All", "$0", "Under $10k", "$40k-50k", "$65k-75k"];

export default function Careers() {
  const [selectedDepartment, setSelectedDepartment] = useState<string>("All");
  const [selectedLocation, setSelectedLocation] = useState<string>("All");
  const [selectedLevel, setSelectedLevel] = useState<string>("All");
  const [selectedSalary, setSelectedSalary] = useState<string>("All");
  
  // Application form state
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [applicationData, setApplicationData] = useState({
    name: "",
    origin: "",
    email: "",
    position: "",
    instagramHandle: "",
    coverLetterText: ""
  });
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [coverLetterFile, setCoverLetterFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredJobs = jobListings.filter(job => {
    if (selectedDepartment !== "All" && job.department !== selectedDepartment) return false;
    if (selectedLocation !== "All" && job.location !== selectedLocation) return false;
    if (selectedLevel !== "All" && job.level !== selectedLevel) return false;
    if (selectedSalary !== "All") {
      const jobSalary = job.salary.replace(/[^\d]/g, ''); // Extract first number
      const salaryNum = parseInt(jobSalary) || 0;
      if (selectedSalary === "$0" && salaryNum !== 0) return false;
      if (selectedSalary === "Under $10k" && salaryNum >= 10) return false;
      if (selectedSalary === "$40k-50k" && (salaryNum < 40 || salaryNum > 50)) return false;
      if (selectedSalary === "$65k-75k" && (salaryNum < 65 || salaryNum > 75)) return false;
    }
    return true;
  });

  const clearFilters = () => {
    setSelectedDepartment("All");
    setSelectedLocation("All");
    setSelectedLevel("All");
    setSelectedSalary("All");
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate required fields
      if (!applicationData.name.trim()) {
        alert('Please enter your full name');
        setIsSubmitting(false);
        return;
      }
      if (!applicationData.origin) {
        alert('Please select your location');
        setIsSubmitting(false);
        return;
      }
      if (!applicationData.email.trim()) {
        alert('Please enter your email address');
        setIsSubmitting(false);
        return;
      }
      if (!applicationData.position) {
        alert('Please select a position');
        setIsSubmitting(false);
        return;
      }
      if (!cvFile) {
        alert('Please upload your CV/Resume');
        setIsSubmitting(false);
        return;
      }

      // Create FormData for file uploads
      const formData = new FormData();
      formData.append('name', applicationData.name.trim());
      formData.append('origin', applicationData.origin);
      formData.append('email', applicationData.email.trim());
      formData.append('position', applicationData.position);
      formData.append('socialMediaHandle', applicationData.instagramHandle.trim());
      formData.append('coverLetterText', applicationData.coverLetterText.trim());
      
      if (cvFile) {
        formData.append('cv', cvFile);
      }
      if (coverLetterFile) {
        formData.append('coverLetter', coverLetterFile);
      }

      // Submit to backend API
      const response = await fetch('/api/career-submissions', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to submit application');
      }

      // Success - reset form and close popup
      setApplicationData({
        name: "",
        origin: "",
        email: "",
        position: "",
        instagramHandle: "",
        coverLetterText: ""
      });
      setCvFile(null);
      setCoverLetterFile(null);
      setShowApplicationForm(false);
      
      // Show success message
      alert('Application submitted successfully! We will contact you soon.');
    } catch (error: any) {
      console.error('Error submitting application:', error);
      alert(`Failed to submit application: ${error.message || 'Please try again.'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setApplicationData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="min-h-screen bg-section p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Padding */}
        <div className="h-8"></div>

        {/* Return Arrow and Social Icons */}
        <div className="flex justify-between items-center mb-8">
          <Link href="/">
            <button
              className="p-3 hover:bg-black/5 rounded-full transition-all duration-200 active:scale-95 active:bg-black/10"
              data-testid="return-arrow"
            >
              <ArrowLeft className="h-6 w-6 text-black" />
            </button>
          </Link>
          
          {/* 3D Social Media Icons */}
          <div className="flex gap-3">
            <a 
              href="https://instagram.com/join.materialized" 
              target="_blank" 
              rel="noopener noreferrer"
              className="social-icon-3d-small dark-grey-3d"
              data-testid="social-instagram"
            >
              <SiInstagram className="w-4 h-4" />
            </a>
            <a 
              href="https://linkedin.com/company/one30m" 
              target="_blank" 
              rel="noopener noreferrer"
              className="social-icon-3d-small dark-grey-3d"
              data-testid="social-linkedin"
            >
              <SiLinkedin className="w-4 h-4" />
            </a>
          </div>
        </div>
        
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl lg:text-5xl font-black text-black mb-4" data-testid="page-title">
            Join Our Team
          </h1>
        </div>

        {/* Department Category Buttons */}
        <div className="flex flex-wrap gap-3 mb-8 justify-center">
          <Button
            variant={selectedDepartment === "All" ? "default" : "outline"}
            onClick={() => setSelectedDepartment("All")}
            className="bg-[#404040] hover:bg-[#303030] text-white border-[#404040]"
            data-testid="department-all"
          >
            All Departments
          </Button>
          {departments.map((dept) => (
            <Button
              key={dept}
              variant={selectedDepartment === dept ? "default" : "outline"}
              onClick={() => setSelectedDepartment(dept)}
              className={selectedDepartment === dept ? "bg-[#404040] hover:bg-[#303030] text-white border-[#404040]" : "bg-white hover:bg-gray-50 text-black border-0"}
              data-testid={`department-${dept.toLowerCase()}`}
            >
              {dept === "Marketing" && <TrendingUp className="w-4 h-4 mr-2" />}
              {dept === "Sales" && <Users className="w-4 h-4 mr-2" />}
              {dept}
            </Button>
          ))}
        </div>

        {/* Filter System */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-black">
                Filter Opportunities
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={clearFilters}
                className="text-[#404040] border-[#404040] hover:bg-[#404040] hover:text-white"
                data-testid="clear-filters"
              >
                <X className="w-4 h-4 mr-1" />
                Clear All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium text-black mb-2 block">Location</label>
                <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                  <SelectTrigger data-testid="location-filter">
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((location) => (
                      <SelectItem key={location} value={location}>
                        {location}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-black mb-2 block">Seniority</label>
                <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                  <SelectTrigger data-testid="level-filter">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    {levels.map((level) => (
                      <SelectItem key={level} value={level}>
                        {level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-black mb-2 block">Salary Range</label>
                <Select value={selectedSalary} onValueChange={setSelectedSalary}>
                  <SelectTrigger data-testid="salary-filter">
                    <SelectValue placeholder="Select range" />
                  </SelectTrigger>
                  <SelectContent>
                    {salaryRanges.map((range) => (
                      <SelectItem key={range} value={range}>
                        {range}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <div className="text-sm text-gray-700">
                  <strong>{filteredJobs.length}</strong> positions available
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Job Listings */}
        <div className="space-y-6">
          {/* First half of job listings */}
          {filteredJobs.slice(0, Math.ceil(filteredJobs.length / 2)).map((job) => (
            <Card key={job.id} className="bg-section-contrast hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <CardTitle className="text-black mb-2" data-testid={`job-title-${job.id}`}>
                      {job.title}
                    </CardTitle>
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                      <Badge variant="secondary" className="bg-purple-200 text-purple-800 border-purple-300">
                        {job.department}
                      </Badge>
                      <div className="flex items-center gap-1 text-gray-700">
                        <MapPin className="w-4 h-4 text-accent-brand" />
                        {job.location}
                      </div>
                      <div className="flex items-center gap-1 text-gray-700">
                        <DollarSign className="w-4 h-4 text-accent-brand" />
                        {job.salary}
                      </div>
                      <Badge className="bg-blue-200 text-blue-800 border-blue-300">
                        {job.level}
                      </Badge>
                    </div>
                  </div>
                  <Button 
                    className="apply-now-3d text-white md:w-auto w-full"
                    onClick={() => setShowApplicationForm(true)}
                    data-testid={`apply-${job.id}`}
                  >
                    Apply Now
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-4" data-testid={`job-description-${job.id}`}>
                  {job.description}
                </p>
                <div>
                  <h4 className="font-semibold text-black mb-2">Requirements:</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {job.requirements.map((req, index) => (
                      <div key={index} className="flex items-start gap-2 text-sm text-gray-700">
                        <img 
                          src={bulletPointPath} 
                          alt="" 
                          className="w-3 h-3 mt-1 flex-shrink-0"
                        />
                        <span>{req}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          
          {/* Company Culture Section - Moved to middle */}
          {filteredJobs.length > 0 && (
            <div className="my-12">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-gradient-to-br from-violet-100/40 via-gray-100/60 to-violet-50/30 border border-violet-300/30 shadow-xl hover:shadow-2xl transition-all duration-300"
                      style={{
                        boxShadow: '0 20px 40px rgba(139,69,195,0.15), 0 8px 16px rgba(107,114,128,0.1), inset 0 2px 4px rgba(255,255,255,0.3), inset 0 -2px 4px rgba(139,69,195,0.1)',
                        backdropFilter: 'blur(8px)',
                        background: 'linear-gradient(135deg, rgba(196,181,253,0.2), rgba(229,231,235,0.4), rgba(221,214,254,0.15))'
                      }}>
                  <CardContent className="text-center p-6">
                    <div className="w-12 h-12 bg-[#404040] rounded-full flex items-center justify-center mx-auto mb-4">
                      <Briefcase className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-black mb-2">Meaningful Work</h3>
                    <p className="text-gray-700 text-sm">
                      Every role contributes directly to building a more ethical and sustainable commerce ecosystem.
                    </p>
                  </CardContent>
                </Card>
                
                <Card className="bg-gradient-to-br from-violet-100/40 via-gray-100/60 to-violet-50/30 border border-violet-300/30 shadow-xl hover:shadow-2xl transition-all duration-300"
                      style={{
                        boxShadow: '0 20px 40px rgba(139,69,195,0.15), 0 8px 16px rgba(107,114,128,0.1), inset 0 2px 4px rgba(255,255,255,0.3), inset 0 -2px 4px rgba(139,69,195,0.1)',
                        backdropFilter: 'blur(8px)',
                        background: 'linear-gradient(135deg, rgba(196,181,253,0.2), rgba(229,231,235,0.4), rgba(221,214,254,0.15))'
                      }}>
                  <CardContent className="text-center p-6">
                    <div className="w-12 h-12 bg-[#404040] rounded-full flex items-center justify-center mx-auto mb-4">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-black mb-2">Growth Opportunities</h3>
                    <p className="text-gray-700 text-sm">
                      Learn cutting-edge technologies while scaling a platform that's revolutionizing video commerce.
                    </p>
                  </CardContent>
                </Card>
                
                <Card className="bg-gradient-to-br from-violet-100/40 via-gray-100/60 to-violet-50/30 border border-violet-300/30 shadow-xl hover:shadow-2xl transition-all duration-300"
                      style={{
                        boxShadow: '0 20px 40px rgba(139,69,195,0.15), 0 8px 16px rgba(107,114,128,0.1), inset 0 2px 4px rgba(255,255,255,0.3), inset 0 -2px 4px rgba(139,69,195,0.1)',
                        backdropFilter: 'blur(8px)',
                        background: 'linear-gradient(135deg, rgba(196,181,253,0.2), rgba(229,231,235,0.4), rgba(221,214,254,0.15))'
                      }}>
                  <CardContent className="text-center p-6">
                    <div className="w-12 h-12 bg-[#404040] rounded-full flex items-center justify-center mx-auto mb-4">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-black mb-2">Culturally Diverse</h3>
                    <p className="text-gray-700 text-sm">
                      Work with a diverse team of innovators committed to ethical business practices and shared success.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
          
          {/* Second half of job listings */}
          {filteredJobs.slice(Math.ceil(filteredJobs.length / 2)).map((job) => (
            <Card key={job.id} className="bg-section-contrast hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <CardTitle className="text-black mb-2" data-testid={`job-title-${job.id}`}>
                      {job.title}
                    </CardTitle>
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                      <Badge variant="secondary" className="bg-purple-200 text-purple-800 border-purple-300">
                        {job.department}
                      </Badge>
                      <div className="flex items-center gap-1 text-gray-700">
                        <MapPin className="w-4 h-4 text-accent-brand" />
                        {job.location}
                      </div>
                      <div className="flex items-center gap-1 text-gray-700">
                        <DollarSign className="w-4 h-4 text-accent-brand" />
                        {job.salary}
                      </div>
                      <Badge className="bg-blue-200 text-blue-800 border-blue-300">
                        {job.level}
                      </Badge>
                    </div>
                  </div>
                  <Button 
                    className="apply-now-3d text-white md:w-auto w-full"
                    onClick={() => setShowApplicationForm(true)}
                    data-testid={`apply-${job.id}`}
                  >
                    Apply Now
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-4" data-testid={`job-description-${job.id}`}>
                  {job.description}
                </p>
                <div>
                  <h4 className="font-semibold text-black mb-2">Requirements:</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {job.requirements.map((req, index) => (
                      <div key={index} className="flex items-start gap-2 text-sm text-gray-700">
                        <img 
                          src={bulletPointPath} 
                          alt="" 
                          className="w-3 h-3 mt-1 flex-shrink-0"
                        />
                        <span>{req}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

      </div>
      
      <div className="h-5"></div>
      
      {/* Application Form Popup */}
      {showApplicationForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="application-form-container relative max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <Card className="border-0 shadow-2xl">
              <CardContent className="p-8">
                {/* Close Button */}
                <button
                  onClick={() => setShowApplicationForm(false)}
                  className="absolute top-4 right-4 w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center transition-colors"
                  data-testid="close-application-form"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Clean Heading */}
                <h1 className="text-3xl font-bold text-center mb-8 text-black">
                  Submit Application
                </h1>

                <form onSubmit={handleFormSubmit} className="space-y-6">
                  {/* Name Field */}
                  <div>
                    <Input
                      id="name"
                      type="text"
                      required
                      value={applicationData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="Full Name *"
                      data-testid="input-name"
                    />
                  </div>

                  {/* Location Field */}
                  <div>
                    <Select value={applicationData.origin} onValueChange={(value) => handleInputChange('origin', value)} required>
                      <SelectTrigger data-testid="select-location">
                        <SelectValue placeholder="Your Location *" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="United States">United States</SelectItem>
                        <SelectItem value="Canada">Canada</SelectItem>
                        <SelectItem value="United Kingdom">United Kingdom</SelectItem>
                        <SelectItem value="France">France</SelectItem>
                        <SelectItem value="Germany">Germany</SelectItem>
                        <SelectItem value="Spain">Spain</SelectItem>
                        <SelectItem value="Italy">Italy</SelectItem>
                        <SelectItem value="Netherlands">Netherlands</SelectItem>
                        <SelectItem value="Australia">Australia</SelectItem>
                        <SelectItem value="New Zealand">New Zealand</SelectItem>
                        <SelectItem value="Japan">Japan</SelectItem>
                        <SelectItem value="South Korea">South Korea</SelectItem>
                        <SelectItem value="Singapore">Singapore</SelectItem>
                        <SelectItem value="Brazil">Brazil</SelectItem>
                        <SelectItem value="Mexico">Mexico</SelectItem>
                        <SelectItem value="Argentina">Argentina</SelectItem>
                        <SelectItem value="India">India</SelectItem>
                        <SelectItem value="China">China</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Email Field */}
                  <div>
                    <Input
                      id="email"
                      type="email"
                      required
                      value={applicationData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="Email Address *"
                      data-testid="input-email"
                    />
                  </div>

                  {/* Position Dropdown */}
                  <div>
                    <Select value={applicationData.position} onValueChange={(value) => handleInputChange('position', value)} required>
                      <SelectTrigger data-testid="select-position">
                        <SelectValue placeholder="Position *" />
                      </SelectTrigger>
                      <SelectContent>
                        {jobListings.map((job) => (
                          <SelectItem key={job.id} value={job.title}>
                            {job.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Instagram Handle Field */}
                  <div>
                    <Input
                      id="instagram"
                      type="text"
                      value={applicationData.instagramHandle}
                      onChange={(e) => handleInputChange('instagramHandle', e.target.value)}
                      placeholder="Instagram Handle (optional)"
                      data-testid="input-instagram"
                    />
                  </div>

                  {/* CV Upload */}
                  <div>
                    <div className="flex items-center gap-3">
                      <label htmlFor="cv" className="cursor-pointer flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-md border transition-colors">
                        <Upload className="w-4 h-4" />
                        <span className="text-sm">CV/Resume (PDF) *</span>
                      </label>
                      <input
                        id="cv"
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                        required
                        data-testid="upload-cv"
                      />
                      {cvFile && (
                        <span className="text-sm text-gray-600">{cvFile.name}</span>
                      )}
                    </div>
                  </div>

                  {/* Cover Letter Upload (Optional) */}
                  <div>
                    <div className="flex items-center gap-3">
                      <label htmlFor="coverLetter" className="cursor-pointer flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-md border transition-colors">
                        <Upload className="w-4 h-4" />
                        <span className="text-sm">Cover Letter (PDF) - Optional</span>
                      </label>
                      <input
                        id="coverLetter"
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={(e) => setCoverLetterFile(e.target.files?.[0] || null)}
                        data-testid="upload-cover-letter"
                      />
                      {coverLetterFile && (
                        <span className="text-sm text-gray-600">{coverLetterFile.name}</span>
                      )}
                    </div>
                  </div>

                  {/* Cover Letter Text Area */}
                  <div>
                    <Textarea
                      id="coverLetterText"
                      value={applicationData.coverLetterText}
                      onChange={(e) => handleInputChange('coverLetterText', e.target.value)}
                      className="min-h-[120px]"
                      placeholder="Or paste your cover letter here - tell us why you're interested in this position..."
                      data-testid="textarea-cover-letter"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="submit-application-btn w-full"
                      data-testid="button-submit-application"
                    >
                      <Send className="w-4 h-4 mr-2" />
                      {isSubmitting ? 'Submitting...' : 'Submit Application'}
                    </button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
      
      {/* Footer */}
      <footer className="bg-[#303030] text-white py-12 -mx-6">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <img 
                src={materializedLogoPath} 
                alt="Materialized" 
                className="h-8 w-auto mb-4 filter brightness-0 invert"
              />
              <p className="text-gray-400 mb-4">
                The future of video commerce is here. Transform your content into revenue with AI-powered interactive experiences.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link 
                    href="/"
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer text-left"
                    data-testid="footer-features"
                  >
                    Features
                  </Link>
                </li>
                <li>
                  <Link 
                    href="/"
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer text-left"
                    data-testid="footer-pricing"
                  >
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link 
                    href="/embed"
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                    data-testid="footer-api-docs"
                  >
                    API Docs
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link 
                    href="/about"
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer text-left"
                    data-testid="footer-about"
                  >
                    About
                  </Link>
                </li>
                <li>
                  <Link 
                    href="/careers"
                    className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                    data-testid="footer-careers"
                  >
                    Careers
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 Materialized. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}