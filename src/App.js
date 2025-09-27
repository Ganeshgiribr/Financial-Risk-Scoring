import React, { useState, useEffect } from "react";
import "./App.css";
import axios from "axios";
import { Button } from "./components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/card";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Badge } from "./components/ui/badge";
import { Separator } from "./components/ui/separator";
import { Alert, AlertDescription } from "./components/ui/alert";
import { Progress } from "./components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Calculator, Upload, TrendingUp, Users, AlertTriangle, CheckCircle, FileText, Download } from 'lucide-react';
import { useToast } from "./hooks/use-toast";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const formatCurrencyINR = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value);

// Risk category colors
const RISK_COLORS = {
  Low: '#22c55e',
  Medium: '#f59e0b', 
  High: '#ef4444'
};

const CHART_COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

const App = () => {
  const [activeTab, setActiveTab] = useState("single");
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState([]);
  const [riskScores, setRiskScores] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [bulkFile, setBulkFile] = useState(null);
  const [bulkResults, setBulkResults] = useState(null);

  // Single client form state
  const [clientForm, setClientForm] = useState({
    name: '',
    age: '',
    income: '',
    portfolio_diversity: '',
    credit_score: '',
    employment_stability: '',
    debt_to_income_ratio: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [clientsRes, scoresRes, analyticsRes] = await Promise.all([
        axios.get(`${API}/clients`),
        axios.get(`${API}/risk-scores`),
        axios.get(`${API}/analytics`)
      ]);
      
      setClients(clientsRes.data);
      setRiskScores(scoresRes.data);
      setAnalytics(analyticsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    }
  };

  const handleInputChange = (field, value) => {
    setClientForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSingleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Convert string values to appropriate types
      const clientData = {
        name: clientForm.name,
        age: parseInt(clientForm.age),
        income: parseFloat(clientForm.income),
        portfolio_diversity: parseFloat(clientForm.portfolio_diversity),
        credit_score: parseInt(clientForm.credit_score),
        employment_stability: parseFloat(clientForm.employment_stability),
        debt_to_income_ratio: parseFloat(clientForm.debt_to_income_ratio)
      };

      const response = await axios.post(`${API}/score`, clientData);
      
      toast.success(`Risk assessment completed! Score: ${response.data.numerical_score.toFixed(1)} (${response.data.risk_category} Risk)`);
      
      // Reset form
      setClientForm({
        name: '',
        age: '',
        income: '',
        portfolio_diversity: '',
        credit_score: '',
        employment_stability: '',
        debt_to_income_ratio: ''
      });
      
      // Refresh data
      await fetchData();
      
    } catch (error) {
      console.error('Error scoring client:', error);
      toast.error('Failed to score client');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkUpload = async () => {
    if (!bulkFile) {
      toast.error('Please select a file first');
      return;
    }
    
    setLoading(true);
    const formData = new FormData();
    formData.append('file', bulkFile);
    
    try {
      const response = await axios.post(`${API}/score-bulk`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setBulkResults(response.data);
      toast.success(`Processed ${response.data.processed} clients successfully`);
      
      // Refresh data
      await fetchData();
      
    } catch (error) {
      console.error('Error uploading file:', error);
      toast.error('Failed to process file');
    } finally {
      setLoading(false);
    }
  };

  const downloadSampleCSV = async () => {
    try {
      const response = await axios.get(`${API}/sample-csv`);
      const blob = new Blob([response.data.csv_content], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sample_clients.csv';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Sample CSV downloaded');
    } catch (error) {
      console.error('Error downloading sample:', error);
      toast.error('Failed to download sample CSV');
    }
  };

  const getRiskBadgeVariant = (category) => {
    switch(category) {
      case 'Low': return 'default';
      case 'Medium': return 'secondary';
      case 'High': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-4 flex items-center justify-center gap-3">
            <Calculator className="w-10 h-10 text-blue-600" />
            Financial Risk Scoring Model
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Advanced ML-powered risk assessment tool analyzing client financial profiles 
            across multiple factors to generate comprehensive risk scores and insights.
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="single" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Single Client
            </TabsTrigger>
            <TabsTrigger value="bulk" className="flex items-center gap-2">
              <Upload className="w-4 h-4" />
              Bulk Upload
            </TabsTrigger>
            <TabsTrigger value="results" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Results
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* Single Client Tab */}
          <TabsContent value="single">
            <Card className="max-w-4xl mx-auto">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="w-5 h-5" />
                  Individual Risk Assessment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSingleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">Client Name</Label>
                      <Input
                        id="name"
                        value={clientForm.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        placeholder="Enter client name"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="age">Age</Label>
                      <Input
                        id="age"
                        type="number"
                        value={clientForm.age}
                        onChange={(e) => handleInputChange('age', e.target.value)}
                        placeholder="Age in years"
                        min="18"
                        max="100"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="income">Annual Income (₹)</Label>
                      <Input
                        id="income"
                        type="number"
                        value={clientForm.income}
                        onChange={(e) => handleInputChange('income', e.target.value)}
                        placeholder="Annual income"
                        min="0"
                        step="1000"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="portfolio_diversity">Portfolio Diversity (0-1)</Label>
                      <Input
                        id="portfolio_diversity"
                        type="number"
                        value={clientForm.portfolio_diversity}
                        onChange={(e) => handleInputChange('portfolio_diversity', e.target.value)}
                        placeholder="0.0 to 1.0"
                        min="0"
                        max="1"
                        step="0.01"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="credit_score">Credit Score</Label>
                      <Input
                        id="credit_score"
                        type="number"
                        value={clientForm.credit_score}
                        onChange={(e) => handleInputChange('credit_score', e.target.value)}
                        placeholder="300-850"
                        min="300"
                        max="850"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="employment_stability">Employment Stability (years)</Label>
                      <Input
                        id="employment_stability"
                        type="number"
                        value={clientForm.employment_stability}
                        onChange={(e) => handleInputChange('employment_stability', e.target.value)}
                        placeholder="Years in current job"
                        min="0"
                        step="0.1"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="debt_to_income_ratio">Debt-to-Income Ratio (0-1)</Label>
                      <Input
                        id="debt_to_income_ratio"
                        type="number"
                        value={clientForm.debt_to_income_ratio}
                        onChange={(e) => handleInputChange('debt_to_income_ratio', e.target.value)}
                        placeholder="0.0 to 1.0"
                        min="0"
                        max="1"
                        step="0.01"
                        required
                      />
                    </div>
                  </div>
                  
                  <Button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700">
                    {loading ? 'Processing...' : 'Calculate Risk Score'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bulk Upload Tab */}
          <TabsContent value="bulk">
            <Card className="max-w-4xl mx-auto">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Bulk Client Processing
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    Upload a CSV or Excel file with client data. Required columns: name, age, income, 
                    portfolio_diversity, credit_score, employment_stability, debt_to_income_ratio
                  </AlertDescription>
                </Alert>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="file">Choose File</Label>
                    <Input
                      id="file"
                      type="file"
                      accept=".csv,.xlsx,.xls"
                      onChange={(e) => setBulkFile(e.target.files[0])}
                      className="mt-2"
                    />
                  </div>
                  
                  <div className="flex gap-4">
                    <Button onClick={handleBulkUpload} disabled={!bulkFile || loading} className="bg-green-600 hover:bg-green-700">
                      {loading ? 'Processing...' : 'Upload & Process'}
                    </Button>
                    <Button variant="outline" onClick={downloadSampleCSV}>
                      <Download className="w-4 h-4 mr-2" />
                      Download Sample CSV
                    </Button>
                  </div>
                </div>

                {bulkResults && (
                  <div className="mt-6 space-y-4">
                    <div className="flex items-center gap-4">
                      <Badge variant={bulkResults.success ? "default" : "destructive"}>
                        {bulkResults.success ? 'Success' : 'Partial Success'}
                      </Badge>
                      <span>Processed: {bulkResults.processed} clients</span>
                    </div>
                    
                    {bulkResults.errors.length > 0 && (
                      <Alert>
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                          <div>Errors encountered:</div>
                          <ul className="mt-2 list-disc list-inside">
                            {bulkResults.errors.slice(0, 5).map((error, index) => (
                              <li key={index} className="text-sm">{error}</li>
                            ))}
                          </ul>
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Results Tab */}
          <TabsContent value="results">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Recent Risk Assessments
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {riskScores.length > 0 ? (
                    <div className="space-y-4">
                      {riskScores.slice(0, 10).map((score) => (
                        <div key={score.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center gap-4">
                            <div>
                              <h4 className="font-semibold">{score.client_name}</h4>
                              <p className="text-sm text-slate-600">
                                {new Date(score.timestamp).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="text-2xl font-bold">{score.numerical_score.toFixed(1)}</div>
                              <div className="text-sm text-slate-600">Risk Score</div>
                              <div className="text-xs text-slate-500">
                                {formatCurrencyINR(score.income || 0)} annual income
                              </div>
                            </div>
                            <Badge variant={getRiskBadgeVariant(score.risk_category)}>
                              {score.risk_category} Risk
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-slate-600">
                      No risk assessments yet. Start by scoring your first client!
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            {analytics && (
              <div className="space-y-6">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-slate-600">Total Clients</p>
                          <p className="text-2xl font-bold">{riskScores.length}</p>
                        </div>
                        <Users className="w-8 h-8 text-blue-600" />
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-slate-600">Average Score</p>
                          <p className="text-2xl font-bold">{analytics.score_statistics.mean.toFixed(1)}</p>
                        </div>
                        <TrendingUp className="w-8 h-8 text-green-600" />
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-slate-600">High Risk Clients</p>
                          <p className="text-2xl font-bold">{analytics.risk_distribution.High}</p>
                        </div>
                        <AlertTriangle className="w-8 h-8 text-red-600" />
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-slate-600">Low Risk Clients</p>
                          <p className="text-2xl font-bold">{analytics.risk_distribution.Low}</p>
                        </div>
                        <CheckCircle className="w-8 h-8 text-green-600" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Risk Distribution Pie Chart */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Risk Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={Object.entries(analytics.risk_distribution).map(([key, value]) => ({
                              name: key,
                              value: value,
                              color: RISK_COLORS[key]
                            }))}
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                            label={({name, value}) => `${name}: ${value}`}
                          >
                            {Object.entries(analytics.risk_distribution).map(([key], index) => (
                              <Cell key={`cell-${index}`} fill={RISK_COLORS[key]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  {/* Factor Importance Chart */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Factor Importance</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart
                          data={Object.entries(analytics.factor_correlation).map(([key, value]) => ({
                            name: key.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
                            importance: (value * 100).toFixed(1)
                          }))}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                          <YAxis />
                          <Tooltip formatter={(value) => [`${value}%`, 'Importance']} />
                          <Bar dataKey="importance" fill="#3b82f6" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>

                {/* Recent Scores Trend */}
                {analytics.recent_scores.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Recent Score Trends</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={analytics.recent_scores}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
      <Toaster />
    </div>
  );
};

export default App;