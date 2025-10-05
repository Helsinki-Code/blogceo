import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  ArrowLeft, Activity, DollarSign, FileText, TrendingUp, 
  Loader2, Image as ImageIcon, Sparkles 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/App";

const BlogEmpireDetail = ({ user }) => {
  const { empireId } = useParams();
  const navigate = useNavigate();
  const [empire, setEmpire] = useState(null);
  const [agents, setAgents] = useState([]);
  const [content, setContent] = useState([]);
  const [revenue, setRevenue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchEmpireData();
  }, [empireId]);

  const fetchEmpireData = async () => {
    try {
      const [empireRes, agentsRes, contentRes, revenueRes] = await Promise.all([
        api.get(`/blog-empires/${empireId}`),
        api.get(`/blog-empires/${empireId}/agents`),
        api.get(`/blog-empires/${empireId}/content`),
        api.get(`/blog-empires/${empireId}/revenue`)
      ]);
      
      setEmpire(empireRes.data);
      setAgents(agentsRes.data);
      setContent(contentRes.data);
      setRevenue(revenueRes.data);
    } catch (error) {
      console.error('Failed to fetch empire data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateContent = async () => {
    setGenerating(true);
    try {
      await api.post(`/blog-empires/${empireId}/generate-content`);
      await fetchEmpireData();
    } catch (error) {
      console.error('Failed to generate content:', error);
      alert('Failed to generate content');
    } finally {
      setGenerating(false);
    }
  };

  const getAgentIcon = (type) => {
    const icons = {
      ceo: "👔",
      research: "🔬",
      content: "✍️",
      marketing: "📱",
      revenue: "💰",
      technical: "⚙️"
    };
    return icons[type] || "🤖";
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading Empire Data...</p>
      </div>
    );
  }

  if (!empire) {
    return (
      <div className="error-page">
        <p>Empire not found</p>
        <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
      </div>
    );
  }

  return (
    <div className="empire-detail">
      {/* Header */}
      <div className="detail-header">
        <Button
          data-testid="back-to-dashboard-btn"
          onClick={() => navigate('/dashboard')}
          variant="ghost"
          className="back-btn"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Dashboard
        </Button>

        <div className="empire-info">
          <div>
            <h1 className="empire-title">{empire.niche}</h1>
            <a 
              href={empire.blog_url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="empire-url"
            >
              {empire.blog_url}
            </a>
          </div>
          <span className={`empire-status ${empire.status}`}>
            {empire.status}
          </span>
        </div>
      </div>

      {/* Metrics */}
      <div className="metrics-grid">
        <Card className="metric-card revenue-card">
          <DollarSign className="w-8 h-8 mb-2" />
          <p className="metric-label">Total Revenue</p>
          <h3 className="metric-value revenue-glow" data-testid="empire-revenue">
            ${empire.metrics?.total_revenue?.toLocaleString() || 0}
          </h3>
        </Card>

        <Card className="metric-card">
          <FileText className="w-8 h-8 mb-2" />
          <p className="metric-label">Articles Published</p>
          <h3 className="metric-value" data-testid="empire-articles">
            {empire.metrics?.total_articles || 0}
          </h3>
        </Card>

        <Card className="metric-card">
          <TrendingUp className="w-8 h-8 mb-2" />
          <p className="metric-label">Monthly Traffic</p>
          <h3 className="metric-value" data-testid="empire-traffic">
            {empire.metrics?.total_traffic?.toLocaleString() || 0}
          </h3>
        </Card>

        <Card className="metric-card">
          <Activity className="w-8 h-8 mb-2" />
          <p className="metric-label">Active Agents</p>
          <h3 className="metric-value" data-testid="empire-agents">
            {empire.metrics?.active_agents || 0}
          </h3>
        </Card>
      </div>

      {/* Main Content */}
      <div className="detail-content">
        <Tabs defaultValue="agents" className="detail-tabs">
          <TabsList className="tabs-list">
            <TabsTrigger value="agents" data-testid="agents-tab">AI Agents</TabsTrigger>
            <TabsTrigger value="content" data-testid="content-tab">Content</TabsTrigger>
            <TabsTrigger value="revenue" data-testid="revenue-tab">Revenue</TabsTrigger>
          </TabsList>

          <TabsContent value="agents" className="tab-content">
            <div className="agents-header">
              <h2 className="section-title">AI Agent Activity</h2>
              <p className="section-subtitle">Real-time view of agents working on your blog empire</p>
            </div>
            
            <div className="agents-grid">
              {agents.map((agent) => (
                <Card key={agent.id} className="agent-card" data-testid={`agent-${agent.agent_type}`}>
                  <div className="agent-header">
                    <span className="agent-emoji">{getAgentIcon(agent.agent_type)}</span>
                    <div className="agent-status-indicator">
                      <div className={`status-dot ${agent.status}`} />
                    </div>
                  </div>
                  <h3 className="agent-name">{agent.agent_type.toUpperCase()} Agent</h3>
                  <p className="agent-task">{agent.current_task || "Monitoring..."}</p>
                  <div className="agent-metrics">
                    <span className={`agent-status-badge ${agent.status}`}>
                      {agent.status}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="content" className="tab-content">
            <div className="content-header">
              <div>
                <h2 className="section-title">Generated Content</h2>
                <p className="section-subtitle">AI-generated articles for your blog</p>
              </div>
              <Button
                data-testid="generate-content-btn"
                onClick={handleGenerateContent}
                disabled={generating}
                className="btn-generate"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generate Article
                  </>
                )}
              </Button>
            </div>

            {content.length === 0 ? (
              <Card className="empty-state">
                <FileText className="w-16 h-16 mb-4 empty-icon" />
                <h3 className="empty-title">No Content Yet</h3>
                <p className="empty-description">
                  Click "Generate Article" to have the AI create your first blog post
                </p>
              </Card>
            ) : (
              <div className="content-grid">
                {content.map((item) => (
                  <Card key={item.id} className="content-card" data-testid={`content-${item.id}`}>
                    <div className="content-header">
                      <h3 className="content-title">{item.title}</h3>
                      <span className={`content-status ${item.status}`}>
                        {item.status}
                      </span>
                    </div>
                    <p className="content-preview">
                      {item.content_text.substring(0, 200)}...
                    </p>
                    <div className="content-meta">
                      <span className="content-type">{item.content_type}</span>
                      <span className="content-date">
                        {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="revenue" className="tab-content">
            <div className="revenue-header">
              <h2 className="section-title">Revenue Streams</h2>
              <p className="section-subtitle">Income from multiple monetization channels</p>
            </div>

            <div className="revenue-overview">
              <Card className="revenue-total-card">
                <h3>Total Revenue</h3>
                <p className="revenue-total" data-testid="revenue-total">
                  ${revenue?.total_revenue?.toLocaleString() || 0}
                </p>
              </Card>
            </div>

            <div className="revenue-streams-grid">
              {revenue?.streams?.map((stream) => (
                <Card key={stream.id} className="revenue-stream-card" data-testid={`revenue-${stream.stream_type}`}>
                  <div className="stream-header">
                    <span className="stream-type">{stream.stream_type.toUpperCase()}</span>
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <p className="stream-amount revenue-glow">
                    ${stream.earnings.toLocaleString()}
                  </p>
                  <p className="stream-date">
                    {new Date(stream.date).toLocaleDateString()}
                  </p>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default BlogEmpireDetail;