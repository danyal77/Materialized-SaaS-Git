import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Briefcase, MapPin, DollarSign, Users, Code, TrendingUp, X } from "lucide-react";

interface Job {
  id: string;
  title: string;
  department: "Marketing" | "Technical" | "Sales";
  location: string;
  salary: string;
  level: string;
  description: string;
  requirements: string[];
}

const jobListings: Job[] = [
  {
    id: "senior-ai-engineer",
    title: "Senior AI Engineer",
    department: "Technical",
    location: "San Francisco",
    salary: "$150k-200k",
    level: "Senior",
    description: "Lead development of our AI-powered product recognition system. Work with computer vision, machine learning, and video analysis technologies to enhance our platform's core capabilities.",
    requirements: ["5+ years Python/ML experience", "Computer vision expertise", "TensorFlow/PyTorch proficiency", "Video processing knowledge"]
  },
  {
    id: "product-marketing-manager",
    title: "Product Marketing Manager",
    department: "Marketing",
    location: "Remote",
    salary: "$100k-130k",
    level: "Mid-level",
    description: "Drive go-to-market strategy for our ethical commerce platform. Develop messaging, positioning, and campaigns that resonate with conscious consumers and ethical brands.",
    requirements: ["3+ years product marketing", "B2B/B2C experience", "Campaign management", "Analytics proficiency"]
  },
  {
    id: "enterprise-sales-director",
    title: "Enterprise Sales Director",
    department: "Sales",
    location: "New York",
    salary: "$120k-160k + Commission",
    level: "Senior",
    description: "Lead enterprise sales efforts to onboard major ethical brands onto our platform. Build relationships with Fortune 500 companies and drive multi-million dollar partnerships.",
    requirements: ["7+ years enterprise sales", "SaaS/Platform experience", "Fortune 500 relationships", "Proven track record"]
  },
  {
    id: "full-stack-developer",
    title: "Full Stack Developer",
    department: "Technical",
    location: "Remote",
    salary: "$90k-120k",
    level: "Mid-level",
    description: "Build and maintain our React/Node.js platform. Work on video processing workflows, user interfaces, and API integrations with e-commerce platforms.",
    requirements: ["3+ years React/Node.js", "TypeScript experience", "Database design", "API development"]
  },
  {
    id: "content-marketing-specialist",
    title: "Content Marketing Specialist",
    department: "Marketing",
    location: "London",
    salary: "£45k-60k",
    level: "Entry Level",
    description: "Create compelling content that showcases ethical brands and educates consumers about sustainable commerce. Manage social media, blog content, and video marketing campaigns.",
    requirements: ["2+ years content marketing", "Social media expertise", "Video editing skills", "SEO knowledge"]
  },
  {
    id: "business-development-manager",
    title: "Business Development Manager",
    department: "Sales",
    location: "Remote",
    salary: "$80k-110k + Commission",
    level: "Mid-level",
    description: "Identify and develop partnerships with ethical brands, content creators, and affiliate networks. Drive platform growth through strategic business relationships.",
    requirements: ["4+ years biz dev", "Partnership experience", "Creator economy knowledge", "Negotiation skills"]
  },
  {
    id: "devops-engineer",
    title: "DevOps Engineer",
    department: "Technical",
    location: "San Francisco",
    salary: "$130k-170k",
    level: "Senior",
    description: "Scale our infrastructure to handle millions of video processing jobs and real-time product recognition. Work with AWS, Kubernetes, and CI/CD pipelines.",
    requirements: ["5+ years DevOps", "AWS/Cloud expertise", "Kubernetes experience", "Monitoring/Logging"]
  },
  {
    id: "growth-marketing-manager",
    title: "Growth Marketing Manager",
    department: "Marketing",
    location: "Remote",
    salary: "$95k-125k",
    level: "Mid-level",
    description: "Drive user acquisition and retention through data-driven marketing campaigns. Optimize funnels, manage paid advertising, and develop viral growth strategies.",
    requirements: ["3+ years growth marketing", "Performance marketing", "A/B testing", "Analytics tools"]
  },
  {
    id: "sales-development-rep",
    title: "Sales Development Representative",
    department: "Sales",
    location: "New York",
    salary: "$50k-70k + Commission",
    level: "Entry Level",
    description: "Generate qualified leads for our enterprise sales team. Conduct outbound prospecting to ethical brands and build our sales pipeline.",
    requirements: ["1+ years SDR experience", "Prospecting skills", "CRM proficiency", "Communication skills"]
  }
];

const departments = ["Marketing", "Technical", "Sales"] as const;
const locations = ["All", "Remote", "San Francisco", "New York", "London"];
const levels = ["All", "Entry Level", "Mid-level", "Senior", "Executive"];
const salaryRanges = ["All", "$50k-75k", "$75k-100k", "$100k-150k", "$150k+"];

export default function Careers() {
  const [selectedDepartment, setSelectedDepartment] = useState<string>("All");
  const [selectedLocation, setSelectedLocation] = useState<string>("All");
  const [selectedLevel, setSelectedLevel] = useState<string>("All");
  const [selectedSalary, setSelectedSalary] = useState<string>("All");

  const filteredJobs = jobListings.filter(job => {
    if (selectedDepartment !== "All" && job.department !== selectedDepartment) return false;
    if (selectedLocation !== "All" && job.location !== selectedLocation) return false;
    if (selectedLevel !== "All" && job.level !== selectedLevel) return false;
    if (selectedSalary !== "All") {
      const jobSalary = job.salary.replace(/[^\d]/g, ''); // Extract first number
      const salaryNum = parseInt(jobSalary);
      if (selectedSalary === "$50k-75k" && (salaryNum < 50 || salaryNum > 75)) return false;
      if (selectedSalary === "$75k-100k" && (salaryNum < 75 || salaryNum > 100)) return false;
      if (selectedSalary === "$100k-150k" && (salaryNum < 100 || salaryNum > 150)) return false;
      if (selectedSalary === "$150k+" && salaryNum < 150) return false;
    }
    return true;
  });

  const clearFilters = () => {
    setSelectedDepartment("All");
    setSelectedLocation("All");
    setSelectedLevel("All");
    setSelectedSalary("All");
  };

  return (
    <div className="min-h-screen bg-section p-6">
      <div className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl lg:text-5xl font-black text-black mb-4" data-testid="page-title">
            Join Our Mission
          </h1>
          <p className="text-lg text-gray-700 max-w-2xl mx-auto">
            Be part of the team revolutionizing commerce through ethical video experiences. 
            Help us build the future of conscious consumption and collaborative success.
          </p>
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
              className="bg-[#404040] hover:bg-[#303030] text-white border-[#404040]"
              data-testid={`department-${dept.toLowerCase()}`}
            >
              {dept === "Marketing" && <TrendingUp className="w-4 h-4 mr-2" />}
              {dept === "Technical" && <Code className="w-4 h-4 mr-2" />}
              {dept === "Sales" && <Users className="w-4 h-4 mr-2" />}
              {dept}
            </Button>
          ))}
        </div>

        {/* Filter System */}
        <Card className="bg-section-contrast mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-black flex items-center gap-3">
                <Briefcase className="w-6 h-6 text-[#404040]" />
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
          {filteredJobs.map((job) => (
            <Card key={job.id} className="bg-section-contrast hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <CardTitle className="text-black mb-2" data-testid={`job-title-${job.id}`}>
                      {job.title}
                    </CardTitle>
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                      <Badge variant="secondary" className="bg-[#404040] text-white">
                        {job.department}
                      </Badge>
                      <div className="flex items-center gap-1 text-gray-700">
                        <MapPin className="w-4 h-4" />
                        {job.location}
                      </div>
                      <div className="flex items-center gap-1 text-gray-700">
                        <DollarSign className="w-4 h-4" />
                        {job.salary}
                      </div>
                      <Badge variant="outline" className="border-[#404040] text-[#404040]">
                        {job.level}
                      </Badge>
                    </div>
                  </div>
                  <Button 
                    className="bg-[#404040] hover:bg-[#303030] text-white md:w-auto w-full"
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
                      <div key={index} className="flex items-center gap-2 text-sm text-gray-700">
                        <div className="w-2 h-2 bg-[#404040] rounded-full"></div>
                        {req}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Company Culture */}
        <Card className="bg-section-contrast mt-12">
          <CardHeader>
            <CardTitle className="text-black flex items-center gap-3">
              <Users className="w-6 h-6 text-[#404040]" />
              Why Join Materialized?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-[#404040] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Briefcase className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-black mb-2">Meaningful Work</h3>
                <p className="text-gray-700 text-sm">
                  Every role contributes directly to building a more ethical and sustainable commerce ecosystem.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-[#404040] rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-black mb-2">Growth Opportunities</h3>
                <p className="text-gray-700 text-sm">
                  Learn cutting-edge technologies while scaling a platform that's revolutionizing video commerce.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-[#404040] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-black mb-2">Collaborative Culture</h3>
                <p className="text-gray-700 text-sm">
                  Work with a diverse team of innovators committed to ethical business practices and shared success.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}