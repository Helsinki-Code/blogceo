import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, TrendingUp, DollarSign, FileText, Activity, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/App";

const Dashboard = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [empires, setEmpires] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, empiresRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/blog-empires')
      ]);
      setStats(statsRes.data);
      setEmpires(empiresRes.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'launching': return 'status-launching';
      case 'active': return 'status-active';
      case 'paused': return 'status-paused';
      default: return '';
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading Command Center...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <h1 className="dashboard-title">
            <Activity className="w-8 h-8 mr-3" />
            CEO Command Center
          </h1>
        </div>
        
        <div className="header-right">
          <div className="user-info">
            <img src={user.picture} alt={user.name} className="user-avatar" />
            <div>
              <p className="user-name">{user.name}</p>
              <p className="user-role">Empire Owner</p>
            </div>
          </div>
          <Button 
            data-testid="logout-btn"
            onClick={onLogout}
            variant="ghost"
            className="logout-btn"
          >
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="stats-grid">
        <Card className="stat-card revenue-card">
          <div className="stat-icon revenue-icon">
            <DollarSign className="w-6 h-6" />
          </div>
          <div className="stat-content">
            <p className="stat-label">Total Revenue</p>
            <h3 className="stat-value revenue-glow" data-testid="total-revenue">
              ${stats?.total_revenue?.toLocaleString() || 0}
            </h3>
            <p className="stat-trend positive">+23% from last month</p>
          </div>
        </Card>

        <Card className="stat-card">
          <div className="stat-icon empires-icon">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div className="stat-content">
            <p className="stat-label">Active Empires</p>
            <h3 className="stat-value" data-testid="total-empires">
              {stats?.total_empires || 0}
            </h3>
            <p className="stat-trend">Running on autopilot</p>
          </div>
        </Card>

        <Card className="stat-card">
          <div className="stat-icon articles-icon">
            <FileText className="w-6 h-6" />
          </div>
          <div className="stat-content">
            <p className="stat-label">Total Articles</p>
            <h3 className="stat-value" data-testid="total-articles">
              {stats?.total_articles || 0}
            </h3>
            <p className="stat-trend">AI-generated content</p>
          </div>
        </Card>

        <Card className="stat-card">
          <div className="stat-icon agents-icon">
            <Activity className="w-6 h-6" />
          </div>
          <div className="stat-content">
            <p className="stat-label">Active Agents</p>
            <h3 className="stat-value" data-testid="active-agents">
              {stats?.active_agents || 0}
            </h3>
            <p className="stat-trend">Working 24/7</p>
          </div>
        </Card>
      </div>

      {/* Blog Empires Section */}
      <div className="empires-section">
        <div className="section-header">
          <h2 className="section-title">Your Blog Empires</h2>
          <Button 
            data-testid="launch-empire-btn"
            onClick={() => navigate('/launch')}
            className="btn-launch"
          >
            <Plus className="w-5 h-5 mr-2" />
            Launch New Empire
          </Button>
        </div>

        {empires.length === 0 ? (
          <Card className="empty-state">
            <div className="empty-content">
              <Activity className="w-16 h-16 mb-4 empty-icon" />
              <h3 className="empty-title">No Blog Empires Yet</h3>
              <p className="empty-description">
                Launch your first AI-powered blog empire and watch as the CEO Agent
                takes complete control, building and monetizing on autopilot.
              </p>
              <Button 
                data-testid="launch-first-empire-btn"
                onClick={() => navigate('/launch')}
                className="btn-launch mt-4"
              >
                <Plus className="w-5 h-5 mr-2" />
                Launch Your First Empire
              </Button>
            </div>
          </Card>
        ) : (
          <div className="empires-grid">
            {empires.map((empire) => (
              <Card 
                key={empire.id} 
                className="empire-card"
                data-testid={`empire-card-${empire.id}`}
                onClick={() => navigate(`/empire/${empire.id}`)}
              >
                <div className="empire-header">
                  <h3 className="empire-title">{empire.niche}</h3>
                  <span className={`empire-status ${getStatusColor(empire.status)}`}>
                    {empire.status}
                  </span>
                </div>

                <div className="empire-url">
                  <a 
                    href={empire.blog_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {empire.blog_url}
                  </a>
                </div>

                <div className="empire-metrics">
                  <div className="metric">
                    <span className="metric-label">Revenue</span>
                    <span className="metric-value revenue-glow">
                      ${empire.metrics?.total_revenue?.toLocaleString() || 0}
                    </span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Articles</span>
                    <span className="metric-value">
                      {empire.metrics?.total_articles || 0}
                    </span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Traffic</span>
                    <span className="metric-value">
                      {empire.metrics?.total_traffic?.toLocaleString() || 0}
                    </span>
                  </div>
                </div>

                <div className="empire-agents">
                  <Activity className="w-4 h-4 agent-pulse" />
                  <span>{empire.metrics?.active_agents || 8} AI Agents Active</span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;