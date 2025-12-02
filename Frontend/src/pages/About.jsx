import React from 'react';

const About = () => {
  return (
    <div className="about-page">
      <header className="page-header">
        <h1>About StockMaster</h1>
      </header>
      
      <div className="about-content">
        <section className="about-section">
          <h2>Our Stock Management System</h2>
          <p>
            StockMaster is a comprehensive stock management solution designed to help businesses 
            efficiently manage their inventory across multiple branches. Our system provides 
            real-time tracking, detailed analytics, and seamless communication between branches.
          </p>
        </section>
        
        <section className="about-section">
          <h2>Key Features</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Inventory Analytics</h3>
              <p>Gain insights into your inventory with detailed charts and reports.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🏪</div>
              <h3>Multi-Branch Support</h3>
              <p>Manage stock across different locations with branch-specific views.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔔</div>
              <h3>Low Stock Alerts</h3>
              <p>Get notified when products reach minimum stock levels.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💬</div>
              <h3>Integrated Messaging</h3>
              <p>Communicate with branch managers directly within the platform.</p>
            </div>
          </div>
        </section>
        
        <section className="about-section">
          <h2>How to Use</h2>
          <div className="steps">
            <div className="step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h3>Login to Your Branch</h3>
                <p>Access your branch-specific inventory and analytics.</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>Manage Products</h3>
                <p>Add, update, or remove products from your inventory.</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>Monitor Stock Levels</h3>
                <p>Keep track of product quantities and receive alerts for low stock.</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">4</div>
              <div className="step-content">
                <h3>Communicate with Branches</h3>
                <p>Use the messaging system to coordinate with other branches.</p>
              </div>
            </div>
          </div>
        </section>
        
        <section className="about-section">
          <h2>Contact Support</h2>
          <p>
            Need help with the system? Our support team is available to assist you with 
            any questions or issues.
          </p>
          <div className="contact-info">
            <div className="contact-item">
              <strong>Email:</strong> support@stockdever.com
            </div>
            <div className="contact-item">
              <strong>Phone:</strong> (+250) 786-995 -747
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;