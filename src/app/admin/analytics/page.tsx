"use client";

import { useQuery } from "@tanstack/react-query";
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Building2, 
  Briefcase, 
  FileText,
  Calendar,
  Download
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { getAllStudentProfiles, getAllCompanies, getInternships, getApplications } from "@/lib/firestore";

export default function AnalyticsPage() {
  // Fetch data for analytics
  const { data: students = [] } = useQuery({
    queryKey: ["analytics-students"],
    queryFn: getAllStudentProfiles,
  });

  const { data: companies = [] } = useQuery({
    queryKey: ["analytics-companies"],
    queryFn: getAllCompanies,
  });

  const { data: internships = [] } = useQuery({
    queryKey: ["analytics-internships"],
    queryFn: getInternships,
  });

  const { data: applications = [] } = useQuery({
    queryKey: ["analytics-applications"],
    queryFn: getApplications,
  });

  // Calculate statistics
  const studentStats = {
    total: students.length,
    active: students.filter(s => s.isActive).length,
    newThisMonth: students.filter(s => {
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
      return s.createdAt?.toDate() >= oneMonthAgo;
    }).length,
  };

  const companyStats = {
    total: companies.length,
    verified: companies.filter(c => c.isVerified).length,
    active: companies.filter(c => c.isActive).length,
  };

  const internshipStats = {
    total: internships.length,
    approved: internships.filter(i => i.status === 'approved').length,
    pending: internships.filter(i => i.status === 'pending').length,
    rejected: internships.filter(i => i.status === 'rejected').length,
  };

  const applicationStats = {
    total: applications.length,
    accepted: applications.filter(a => a.status === 'Accepted').length,
    rejected: applications.filter(a => a.status === 'Rejected').length,
    underReview: applications.filter(a => a.status === 'Under Review').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Analytics & Reports</h1>
          <p className="text-muted-foreground">Platform performance metrics and insights</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90 text-white">
          <Download className="mr-2 h-4 w-4" />
          Export Report
        </Button>
      </div>

      {/* Time Filter */}
      <Card className="glass-card border-white/5">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <Calendar className="text-muted-foreground h-5 w-5" />
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="border-white/10 hover:bg-white/5 bg-primary text-white">
                Weekly
              </Button>
              <Button variant="outline" size="sm" className="border-white/10 hover:bg-white/5">
                Monthly
              </Button>
              <Button variant="outline" size="sm" className="border-white/10 hover:bg-white/5">
                Yearly
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Students Statistics */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">Students</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="glass-card border-white/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                  <Users className="text-blue-500 h-6 w-6" />
                </div>
                <div className="flex items-center gap-1 text-sm text-green-500">
                  <TrendingUp size={16} />
                  <span>+12%</span>
                </div>
              </div>
              <h3 className="text-3xl font-bold text-white mb-1">{studentStats.total}</h3>
              <p className="text-muted-foreground">Total Students</p>
            </CardContent>
          </Card>
          <Card className="glass-card border-white/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                  <Users className="text-green-500 h-6 w-6" />
                </div>
                <div className="flex items-center gap-1 text-sm text-green-500">
                  <TrendingUp size={16} />
                  <span>+8%</span>
                </div>
              </div>
              <h3 className="text-3xl font-bold text-white mb-1">{studentStats.active}</h3>
              <p className="text-muted-foreground">Active Students</p>
            </CardContent>
          </Card>
          <Card className="glass-card border-white/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                  <Users className="text-purple-500 h-6 w-6" />
                </div>
                <div className="flex items-center gap-1 text-sm text-green-500">
                  <TrendingUp size={16} />
                  <span>+15%</span>
                </div>
              </div>
              <h3 className="text-3xl font-bold text-white mb-1">{studentStats.newThisMonth}</h3>
              <p className="text-muted-foreground">New This Month</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Companies Statistics */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">Companies</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="glass-card border-white/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                  <Building2 className="text-blue-500 h-6 w-6" />
                </div>
                <div className="flex items-center gap-1 text-sm text-green-500">
                  <TrendingUp size={16} />
                  <span>+8%</span>
                </div>
              </div>
              <h3 className="text-3xl font-bold text-white mb-1">{companyStats.total}</h3>
              <p className="text-muted-foreground">Total Companies</p>
            </CardContent>
          </Card>
          <Card className="glass-card border-white/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                  <Building2 className="text-green-500 h-6 w-6" />
                </div>
                <div className="flex items-center gap-1 text-sm text-green-500">
                  <TrendingUp size={16} />
                  <span>+5%</span>
                </div>
              </div>
              <h3 className="text-3xl font-bold text-white mb-1">{companyStats.verified}</h3>
              <p className="text-muted-foreground">Verified Companies</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Internships Statistics */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">Internships</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="glass-card border-white/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                  <Briefcase className="text-blue-500 h-6 w-6" />
                </div>
                <div className="flex items-center gap-1 text-sm text-green-500">
                  <TrendingUp size={16} />
                  <span>+15%</span>
                </div>
              </div>
              <h3 className="text-3xl font-bold text-white mb-1">{internshipStats.total}</h3>
              <p className="text-muted-foreground">Total Internships</p>
            </CardContent>
          </Card>
          <Card className="glass-card border-white/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                  <Briefcase className="text-green-500 h-6 w-6" />
                </div>
                <div className="flex items-center gap-1 text-sm text-green-500">
                  <TrendingUp size={16} />
                  <span>+10%</span>
                </div>
              </div>
              <h3 className="text-3xl font-bold text-white mb-1">{internshipStats.approved}</h3>
              <p className="text-muted-foreground">Approved</p>
            </CardContent>
          </Card>
          <Card className="glass-card border-white/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
                  <Briefcase className="text-yellow-500 h-6 w-6" />
                </div>
                <div className="flex items-center gap-1 text-sm text-yellow-500">
                  <TrendingUp size={16} />
                  <span>0%</span>
                </div>
              </div>
              <h3 className="text-3xl font-bold text-white mb-1">{internshipStats.pending}</h3>
              <p className="text-muted-foreground">Pending Approval</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Applications Statistics */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">Applications</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="glass-card border-white/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                  <FileText className="text-blue-500 h-6 w-6" />
                </div>
                <div className="flex items-center gap-1 text-sm text-green-500">
                  <TrendingUp size={16} />
                  <span>+20%</span>
                </div>
              </div>
              <h3 className="text-3xl font-bold text-white mb-1">{applicationStats.total}</h3>
              <p className="text-muted-foreground">Total Applications</p>
            </CardContent>
          </Card>
          <Card className="glass-card border-white/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                  <FileText className="text-green-500 h-6 w-6" />
                </div>
                <div className="flex items-center gap-1 text-sm text-green-500">
                  <TrendingUp size={16} />
                  <span>+12%</span>
                </div>
              </div>
              <h3 className="text-3xl font-bold text-white mb-1">{applicationStats.accepted}</h3>
              <p className="text-muted-foreground">Accepted</p>
            </CardContent>
          </Card>
          <Card className="glass-card border-white/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
                  <FileText className="text-red-500 h-6 w-6" />
                </div>
                <div className="flex items-center gap-1 text-sm text-red-500">
                  <TrendingUp size={16} />
                  <span>+5%</span>
                </div>
              </div>
              <h3 className="text-3xl font-bold text-white mb-1">{applicationStats.rejected}</h3>
              <p className="text-muted-foreground">Rejected</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Charts Section */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">Growth Overview</h2>
        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle className="text-white">Platform Growth</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="p-6 bg-white/5 rounded-lg">
                <h4 className="text-sm text-muted-foreground mb-2">Student Growth</h4>
                <div className="h-32 flex items-end gap-1">
                  {[40, 55, 45, 60, 75, 65, 80, 90, 85, 95].map((height, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-primary/60 rounded-t"
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
              </div>
              <div className="p-6 bg-white/5 rounded-lg">
                <h4 className="text-sm text-muted-foreground mb-2">Company Growth</h4>
                <div className="h-32 flex items-end gap-1">
                  {[20, 25, 30, 35, 40, 45, 50, 55, 60, 65].map((height, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-secondary/60 rounded-t"
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
              </div>
              <div className="p-6 bg-white/5 rounded-lg">
                <h4 className="text-sm text-muted-foreground mb-2">Internship Growth</h4>
                <div className="h-32 flex items-end gap-1">
                  {[30, 40, 35, 50, 45, 60, 55, 70, 65, 80].map((height, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-green-500/60 rounded-t"
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
              </div>
              <div className="p-6 bg-white/5 rounded-lg">
                <h4 className="text-sm text-muted-foreground mb-2">Application Growth</h4>
                <div className="h-32 flex items-end gap-1">
                  {[50, 60, 55, 70, 65, 80, 75, 90, 85, 100].map((height, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-pink-500/60 rounded-t"
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
