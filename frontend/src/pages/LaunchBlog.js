import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Rocket, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { api } from "@/App";

const LaunchBlog = ({ user }) => {
  const navigate = useNavigate();
  const [niche, setNiche] = useState("");
  const [businessModels, setBusinessModels] = useState([]);
  const [launching, setLaunching] = useState(false);
  const [analysisPhase, setAnalysisPhase] = useState("");

  const businessModelOptions = [
    { id: "ads", label: "Display Ads", description: "Google AdSense, Media.net" },
    { id: "affiliate", label: "Affiliate Marketing", description: "Product recommendations" },
    { id: "products", label: "Digital Products", description: "Courses, ebooks, templates" },
    { id: "sponsored", label: "Sponsored Content", description: "Brand partnerships" }
  ];

  const toggleBusinessModel = (id) => {
    setBusinessModels(prev =>
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    );
  };

  const handleLaunch = async () => {
    if (!niche.trim() || businessModels.length === 0) {
      alert("Please enter a niche and select at least one business model");
      return;
    }

    setLaunching(true);
    
    // Simulate CEO Agent analysis phases
    const phases = [
      "Analyzing market opportunity...",
      "Researching competition...",
      "Identifying keyword opportunities...",
      "Planning content strategy...",
      "Deploying AI agents...",
      "Initializing blog infrastructure...",
      "Setting up revenue streams...",
      "Launching blog empire..."
    ];

    for (let i = 0; i < phases.length; i++) {
      setAnalysisPhase(phases[i]);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    try {
      const response = await api.post('/blog-empires', {
        niche,
        business_model: businessModels,
        target_market: {
          geographic: "Global",
          demographic: "18-65"
        }
      });

      navigate(`/empire/${response.data.id}`);
    } catch (error) {
      console.error('Failed to launch empire:', error);
      alert("Failed to launch empire. Please try again.");
    } finally {
      setLaunching(false);
    }
  };

  if (launching) {
    return (
      <div className="launch-loading">
        <Card className="launch-loading-card">
          <div className="ceo-agent-display">
            <div className="agent-avatar">
              <Loader2 className="w-16 h-16 animate-spin" />
            </div>
            <h2 className="agent-title">CEO Agent Working</h2>
            <p className="agent-status">{analysisPhase}</p>
            
            <div className="progress-bar">
              <div className="progress-fill" />
            </div>
            
            <div className="agent-tasks">
              <div className="task-item">
                <div className="task-indicator active" />
                <span>Market Research Agent</span>
              </div>
              <div className="task-item">
                <div className="task-indicator active" />
                <span>Content Strategy Agent</span>
              </div>
              <div className="task-item">
                <div className="task-indicator active" />
                <span>Technical Setup Agent</span>
              </div>
              <div className="task-item">
                <div className="task-indicator" />
                <span>Revenue Optimization Agent</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="launch-page">
      <div className="launch-container">
        <Button
          data-testid="back-btn"
          onClick={() => navigate('/dashboard')}
          variant="ghost"
          className="back-btn"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Dashboard
        </Button>

        <div className="launch-header">
          <h1 className="launch-title">
            <Rocket className="w-12 h-12 mr-4" />
            Launch New Blog Empire
          </h1>
          <p className="launch-subtitle">
            Input your niche and the CEO Agent will take complete control,
            building and monetizing your blog empire on autopilot.
          </p>
        </div>

        <Card className="launch-form-card">
          <div className="form-section">
            <label className="form-label">
              Blog Niche <span className="required">*</span>
            </label>
            <p className="form-help">
              Enter the topic or industry for your blog (e.g., "Sustainable Living", "AI Technology", "Personal Finance")
            </p>
            <Input
              data-testid="niche-input"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="e.g., Sustainable Living, AI Technology, Personal Finance"
              className="niche-input"
            />
          </div>

          <div className="form-section">
            <label className="form-label">
              Business Model <span className="required">*</span>
            </label>
            <p className="form-help">
              Select one or more monetization strategies for your blog empire
            </p>
            <div className="business-models-grid">
              {businessModelOptions.map((model) => (
                <Card
                  key={model.id}
                  className={`business-model-card ${businessModels.includes(model.id) ? 'selected' : ''}`}
                  onClick={() => toggleBusinessModel(model.id)}
                  data-testid={`business-model-${model.id}`}
                >
                  <div className="model-checkbox">
                    <Checkbox
                      checked={businessModels.includes(model.id)}
                      onCheckedChange={() => toggleBusinessModel(model.id)}
                    />
                  </div>
                  <div className="model-content">
                    <h4 className="model-label">{model.label}</h4>
                    <p className="model-description">{model.description}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <div className="ceo-briefing">
            <h3 className="briefing-title">CEO Agent Briefing</h3>
            <p className="briefing-text">
              Upon launch, the CEO Agent will:
            </p>
            <ul className="briefing-list">
              <li>Conduct comprehensive market and competitor research</li>
              <li>Identify high-value, low-competition keywords</li>
              <li>Deploy specialized AI agents for content, marketing, and revenue</li>
              <li>Generate and publish high-quality articles automatically</li>
              <li>Implement {businessModels.length > 0 ? businessModels.join(", ") : "selected"} monetization strategies</li>
              <li>Optimize and scale operations continuously</li>
            </ul>
          </div>

          <Button
            data-testid="launch-btn"
            onClick={handleLaunch}
            disabled={!niche.trim() || businessModels.length === 0}
            className="btn-launch-primary"
          >
            <Rocket className="w-5 h-5 mr-2" />
            Launch Blog Empire
          </Button>
        </Card>
      </div>
    </div>
  );
};

export default LaunchBlog;