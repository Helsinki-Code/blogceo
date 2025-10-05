import React from "react";
import { ArrowRight, Cpu, TrendingUp, Zap, DollarSign, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const LandingPage = () => {
  const handleLogin = () => {
    const redirectUrl = encodeURIComponent(window.location.origin + '/dashboard');
    window.location.href = `https://auth.emergentagent.com/?redirect=${redirectUrl}`;
  };

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div 
          className="hero-background"
          style={{
            backgroundImage: `linear-gradient(rgba(10, 10, 10, 0.85), rgba(10, 10, 10, 0.9)), url('https://images.unsplash.com/photo-1728632286888-04c64f48e506?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHw0fHxmdXR1cmlzdGljJTIwY29tbWFuZCUyMGNlbnRlcnxlbnwwfHx8fDE3NTk2NDAzMjB8MA&ixlib=rb-4.1.0&q=85')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        
        <div className="hero-content">
          <div className="hero-badge">
            <Zap className="w-4 h-4" />
            <span>Powered by GPT-5 & Advanced AI</span>
          </div>
          
          <h1 className="hero-title">
            Build Your <span className="gradient-text">AI Blog Empire</span>
            <br />
            on Complete Autopilot
          </h1>
          
          <p className="hero-subtitle">
            Revolutionary CEO Agent takes full control. Just input your niche and watch
            as AI agents research, write, publish, market, and monetize entire blog businesses
            while you scale to multiple niches simultaneously.
          </p>
          
          <div className="hero-cta">
            <Button 
              data-testid="get-started-btn"
              onClick={handleLogin}
              className="cta-primary"
            >
              Launch Your First Empire
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            
            <div className="hero-stats">
              <div className="stat-item">
                <span className="stat-value revenue-glow">$247K+</span>
                <span className="stat-label">Generated Revenue</span>
              </div>
              <div className="stat-divider" />
              <div className="stat-item">
                <span className="stat-value">10K+</span>
                <span className="stat-label">Articles Published</span>
              </div>
              <div className="stat-divider" />
              <div className="stat-item">
                <span className="stat-value">500+</span>
                <span className="stat-label">Active Blogs</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="section-header">
          <h2 className="section-title">
            The AI Agent <span className="gradient-text">Hierarchy</span>
          </h2>
          <p className="section-subtitle">
            Multiple specialized AI agents working in perfect harmony to build your blog empire
          </p>
        </div>

        <div className="features-grid">
          <Card className="feature-card ceo-card">
            <div className="feature-icon ceo-icon">
              <Cpu className="w-8 h-8" />
            </div>
            <h3 className="feature-title">CEO Agent</h3>
            <p className="feature-description">
              Master orchestrator that coordinates all agents, makes strategic decisions,
              and manages multiple blog properties simultaneously. Your AI business partner.
            </p>
            <div className="feature-tags">
              <span className="tag">Strategic Planning</span>
              <span className="tag">Resource Allocation</span>
              <span className="tag">Growth Optimization</span>
            </div>
          </Card>

          <Card className="feature-card">
            <div className="feature-icon research-icon">
              <BarChart3 className="w-8 h-8" />
            </div>
            <h3 className="feature-title">Research Division</h3>
            <p className="feature-description">
              Market research, keyword intelligence, trend forecasting, and competitor analysis
              agents discover high-value opportunities automatically.
            </p>
            <ul className="feature-list">
              <li>• Market Analysis Agent</li>
              <li>• Keyword Intelligence Agent</li>
              <li>• Trend Forecasting Agent</li>
            </ul>
          </Card>

          <Card className="feature-card">
            <div className="feature-icon content-icon">
              <Zap className="w-8 h-8" />
            </div>
            <h3 className="feature-title">Content Production</h3>
            <p className="feature-description">
              Writing, image generation, video creation, and SEO optimization agents
              produce high-quality content at scale, 24/7.
            </p>
            <ul className="feature-list">
              <li>• GPT-5 Content Writing</li>
              <li>• AI Image Generation</li>
              <li>• Technical SEO Optimization</li>
            </ul>
          </Card>

          <Card className="feature-card">
            <div className="feature-icon revenue-icon">
              <DollarSign className="w-8 h-8" />
            </div>
            <h3 className="feature-title">Revenue Optimization</h3>
            <p className="feature-description">
              Monetization, product creation, and conversion optimization agents
              maximize revenue across all streams automatically.
            </p>
            <ul className="feature-list">
              <li>• Ad Placement Optimization</li>
              <li>• Affiliate Management</li>
              <li>• Digital Product Creation</li>
            </ul>
          </Card>

          <Card className="feature-card">
            <div className="feature-icon marketing-icon">
              <TrendingUp className="w-8 h-8" />
            </div>
            <h3 className="feature-title">Marketing Division</h3>
            <p className="feature-description">
              Social media automation, email marketing, link building, and PR agents
              distribute content and build authority.
            </p>
            <ul className="feature-list">
              <li>• Social Media Automation</li>
              <li>• Email Campaign Management</li>
              <li>• Link Building Strategy</li>
            </ul>
          </Card>

          <Card className="feature-card">
            <div className="feature-icon technical-icon">
              <Cpu className="w-8 h-8" />
            </div>
            <h3 className="feature-title">Technical Operations</h3>
            <p className="feature-description">
              Website management, performance optimization, security, and analytics agents
              ensure technical excellence.
            </p>
            <ul className="feature-list">
              <li>• Website Builder Agent</li>
              <li>• Performance Optimization</li>
              <li>• Security & Backups</li>
            </ul>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <h2 className="cta-title">
            Ready to Build Your <span className="revenue-glow">AI Blog Empire?</span>
          </h2>
          <p className="cta-description">
            Join hundreds of entrepreneurs leveraging AI to build profitable blog businesses on autopilot.
            Launch your first empire in minutes.
          </p>
          <Button 
            data-testid="cta-bottom-btn"
            onClick={handleLogin}
            className="cta-primary large"
          >
            Start Building Now
            <ArrowRight className="ml-2 w-6 h-6" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <p>© 2025 AI Blog Empire Builder. Powered by GPT-5 & Advanced AI Technology.</p>
      </footer>
    </div>
  );
};

export default LandingPage;