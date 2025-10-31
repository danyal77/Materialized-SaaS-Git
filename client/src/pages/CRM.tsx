import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Eye, FileText, MessageSquare, Calendar, MapPin, Briefcase, User, Filter, Search, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

interface CareerSubmission {
  id: string;
  name: string;
  email: string;
  origin: string;
  position: string;
  socialMediaHandle: string | null;
  coverLetterText: string | null;
  cvFilePath: string | null;
  coverLetterFilePath: string | null;
  submittedAt: string;
  status: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function CRM() {
  const [submissions, setSubmissions] = useState<CareerSubmission[]>([]);
  const [filteredSubmissions, setFilteredSubmissions] = useState<CareerSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState<CareerSubmission | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [positionFilter, setPositionFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  
  // Fetch submissions on component mount
  useEffect(() => {
    fetchSubmissions();
  }, []);

  // Filter submissions when filters change
  useEffect(() => {
    let filtered = submissions;

    if (statusFilter !== "all") {
      filtered = filtered.filter(sub => sub.status === statusFilter);
    }

    if (positionFilter !== "all") {
      filtered = filtered.filter(sub => sub.position === positionFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(sub => 
        sub.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.origin.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredSubmissions(filtered);
  }, [submissions, statusFilter, positionFilter, searchTerm]);

  const fetchSubmissions = async () => {
    try {
      const response = await fetch('/api/career-submissions');
      if (response.ok) {
        const data = await response.json();
        setSubmissions(data);
      }
    } catch (error) {
      console.error('Error fetching submissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSubmissionStatus = async (id: string, status: string, notes?: string) => {
    try {
      const response = await fetch(`/api/career-submissions/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status, notes }),
      });

      if (response.ok) {
        fetchSubmissions(); // Refresh the list
      }
    } catch (error) {
      console.error('Error updating submission:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'reviewed': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'hired': return 'bg-green-100 text-green-800 border-green-300';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const uniquePositions = [...new Set(submissions.map(sub => sub.position))];

  if (loading) {
    return (
      <div className="min-h-screen bg-section p-6">
        <div className="max-w-7xl mx-auto">
          <div className="h-8"></div>
          <div className="text-center">Loading submissions...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-section p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Padding */}
        <div className="h-8"></div>

        {/* Return Arrow */}
        <div className="mb-8">
          <Link href="/">
            <button
              className="p-3 hover:bg-black/5 rounded-full transition-all duration-200 active:scale-95 active:bg-black/10"
              data-testid="return-arrow"
            >
              <ArrowLeft className="w-6 h-6 text-[#404040]" />
            </button>
          </Link>
        </div>

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-heading font-bold text-black mb-2">
            Career Applications CRM
          </h1>
          <p className="text-gray-600">
            Manage and track all job applications submitted through the careers page.
          </p>
        </div>

        {/* Filters and Search */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-gray-500" />
                <Input
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-64 search-typewriter"
                  style={{ color: "#000000", borderRadius: "30px" }}
                  data-testid="search-submissions"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40 auth-select-no-hover" data-testid="filter-status">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="reviewed">Reviewed</SelectItem>
                    <SelectItem value="hired">Hired</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-gray-500" />
                <Select value={positionFilter} onValueChange={setPositionFilter}>
                  <SelectTrigger className="w-48 auth-select-no-hover" data-testid="filter-position">
                    <SelectValue placeholder="Filter by position" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Positions</SelectItem>
                    {uniquePositions.map((position) => (
                      <SelectItem key={position} value={position}>
                        {position}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="text-sm text-gray-500">
                {filteredSubmissions.length} of {submissions.length} applications
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submissions Grid */}
        <div className="grid gap-6">
          {filteredSubmissions.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">No applications found</h3>
                <p className="text-gray-500">
                  {submissions.length === 0 
                    ? "No career applications have been submitted yet."
                    : "Try adjusting your filters to see more results."
                  }
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredSubmissions.map((submission) => (
              <Card key={submission.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-xl font-semibold text-black" data-testid={`submission-name-${submission.id}`}>
                          {submission.name}
                        </h3>
                        <Badge className={getStatusColor(submission.status)} data-testid={`submission-status-${submission.id}`}>
                          {submission.status}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Briefcase className="w-4 h-4" />
                          <span className="font-medium">Position:</span>
                          <span data-testid={`submission-position-${submission.id}`}>{submission.position}</span>
                        </div>

                        <div className="flex items-center gap-2 text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span className="font-medium">Submitted:</span>
                          <span data-testid={`submission-date-${submission.id}`}>{formatDate(submission.submittedAt)}</span>
                        </div>

                        <div className="flex items-center gap-2 text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span className="font-medium">Origin:</span>
                          <span data-testid={`submission-origin-${submission.id}`}>{submission.origin}</span>
                        </div>

                        <div className="flex items-center gap-2 text-gray-600">
                          <User className="w-4 h-4" />
                          <span className="font-medium">Social:</span>
                          <span data-testid={`submission-social-${submission.id}`}>
                            {submission.socialMediaHandle || 'Not provided'}
                          </span>
                        </div>
                      </div>

                      <div className="text-sm text-gray-600 mb-4">
                        <strong>Email:</strong> {submission.email}
                      </div>

                      {submission.notes && (
                        <div className="text-sm text-gray-600 mb-4 p-3 bg-gray-50 rounded-lg">
                          <strong>Notes:</strong> {submission.notes}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setSelectedSubmission(submission)}
                            data-testid={`view-submission-${submission.id}`}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View Details
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Application Details - {submission.name}</DialogTitle>
                          </DialogHeader>
                          
                          {selectedSubmission && (
                            <div className="space-y-6">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-sm font-medium text-gray-700">Status</label>
                                  <Select 
                                    value={selectedSubmission.status} 
                                    onValueChange={(value) => updateSubmissionStatus(selectedSubmission.id, value, selectedSubmission.notes || undefined)}
                                  >
                                    <SelectTrigger data-testid="update-status">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="pending">Pending</SelectItem>
                                      <SelectItem value="reviewed">Reviewed</SelectItem>
                                      <SelectItem value="hired">Hired</SelectItem>
                                      <SelectItem value="rejected">Rejected</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <label className="text-sm font-medium text-gray-700">Submitted</label>
                                  <div className="text-sm text-gray-600 pt-2">
                                    {formatDate(selectedSubmission.submittedAt)}
                                  </div>
                                </div>
                              </div>

                              {selectedSubmission.coverLetterText && (
                                <div>
                                  <label className="text-sm font-medium text-gray-700">Cover Letter</label>
                                  <div className="mt-1 p-3 bg-gray-50 rounded-lg text-sm">
                                    {selectedSubmission.coverLetterText}
                                  </div>
                                </div>
                              )}

                              <div>
                                <label className="text-sm font-medium text-gray-700">Internal Notes</label>
                                <Textarea
                                  value={selectedSubmission.notes || ''}
                                  onChange={(e) => setSelectedSubmission({...selectedSubmission, notes: e.target.value})}
                                  placeholder="Add internal notes about this applicant..."
                                  className="mt-1"
                                  data-testid="submission-notes"
                                />
                                <Button 
                                  onClick={() => updateSubmissionStatus(selectedSubmission.id, selectedSubmission.status, selectedSubmission.notes || undefined)}
                                  className="mt-2"
                                  size="sm"
                                  data-testid="save-notes"
                                >
                                  Save Notes
                                </Button>
                              </div>

                              {(selectedSubmission.cvFilePath || selectedSubmission.coverLetterFilePath) && (
                                <div>
                                  <label className="text-sm font-medium text-gray-700">Attachments</label>
                                  <div className="mt-1 space-y-2">
                                    {selectedSubmission.cvFilePath && (
                                      <div className="flex items-center gap-2 text-sm text-blue-600">
                                        <FileText className="w-4 h-4" />
                                        CV/Resume
                                      </div>
                                    )}
                                    {selectedSubmission.coverLetterFilePath && (
                                      <div className="flex items-center gap-2 text-sm text-blue-600">
                                        <FileText className="w-4 h-4" />
                                        Cover Letter PDF
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}