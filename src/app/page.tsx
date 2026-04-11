'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, FileText, BarChart3, Clock, Rocket, Building2, Store, Users, CheckCircle2 } from 'lucide-react';

export default function HomePage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* 1. Header / Navigation */}
      <header style={{
        padding: '20px 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid var(--border-primary)',
        backdropFilter: 'blur(10px)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36,
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            borderRadius: 'var(--radius-md)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20, fontWeight: 800, color: 'var(--bg-primary)'
          }}>E</div>
          <span style={{ fontSize: 20, fontWeight: 700 }}>ExportMitra</span>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <Link href="/login" className="btn btn-ghost">Sign In</Link>
          <Link href="/signup" className="btn btn-primary">Get Started</Link>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section style={{
        padding: '100px 20px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        background: 'radial-gradient(ellipse at top, rgba(6, 214, 160, 0.15), transparent 70%)',
      }}>
        <div className="badge badge-success animate-in" style={{ marginBottom: 24 }}>New: Smart Profile Intelligence</div>
        <h1 className="animate-in" style={{
          fontSize: 56, fontWeight: 800, maxWidth: 900, lineHeight: 1.1, marginBottom: 24,
          background: 'linear-gradient(135deg, var(--text-primary), var(--text-secondary))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          AI-Driven Export Compliance and Intelligence Platform
        </h1>
        <p className="animate-in animate-in-delay-1" style={{ fontSize: 20, color: 'var(--text-secondary)', maxWidth: 700, lineHeight: 1.6, marginBottom: 40 }}>
          Simplify export readiness, verify compliance, manage documentation, and unlock market insights—all from one secure, centralized workspace.
        </p>
        <div className="animate-in animate-in-delay-2" style={{ display: 'flex', gap: 20, justifyContent: 'center' }}>
          <Link href="/signup" className="btn btn-primary btn-lg">Get Started Now</Link>
          <Link href="/login" className="btn btn-secondary btn-lg">Sign In</Link>
        </div>
      </section>

      {/* 3. What the platform does */}
      <section style={{ padding: '80px 40px', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <h2 style={{ fontSize: 36, fontWeight: 700, marginBottom: 16 }}>Everything you need to export</h2>
          <p style={{ fontSize: 18, color: 'var(--text-secondary)' }}>Powerful tools designed specifically for Indian context.</p>
        </div>

        <div className="grid-3" style={{ gap: 24 }}>
          <div className="glass-card">
            <div className="stat-icon teal" style={{ marginBottom: 20 }}><ShieldCheck size={24} /></div>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 10 }}>Compliance Checklist</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.5 }}>
              Personalized document checklists based on your specific product and target countries. Know exactly what you need.
            </p>
          </div>
          <div className="glass-card">
            <div className="stat-icon purple" style={{ marginBottom: 20 }}><Users size={24} /></div>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 10 }}>Consultant Workflow</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.5 }}>
              Seamlessly connect with your Consultant. Send, verify, and track all required certificates directly on the platform.
            </p>
          </div>
          <div className="glass-card">
            <div className="stat-icon blue" style={{ marginBottom: 20 }}><BarChart3 size={24} /></div>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 10 }}>BI Tools & Insights</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.5 }}>
              Analyze profit margins, pricing, and buyer demands using artificial intelligence trained on your business profile.
            </p>
          </div>
          <div className="glass-card">
            <div className="stat-icon amber" style={{ marginBottom: 20 }}><Clock size={24} /></div>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 10 }}>Reminders & Updates</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.5 }}>
              Never miss a renewal. Custom alerts track expiring documents and notify you before it impacts shipping.
            </p>
          </div>
          <div className="glass-card" style={{ gridColumn: 'span 2' }}>
            <div className="stat-icon teal" style={{ marginBottom: 20 }}><FileText size={24} /></div>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 10 }}>Profile-Based Guidance</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.5 }}>
              Our platform adapts to you. Whether you are selling tech services to the US or agricultural goods to the GCC, everything from compliance to market insights automatically shapes around your completed business profile.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Who it is for */}
      <section style={{ padding: '80px 40px', background: 'var(--bg-tertiary)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <h2 style={{ fontSize: 36, fontWeight: 700, marginBottom: 16 }}>Built for every exporter</h2>
            <p style={{ fontSize: 18, color: 'var(--text-secondary)' }}>From fresh startups to established enterprises.</p>
          </div>
          <div className="grid-4" style={{ gap: 24 }}>
            <div className="glass-card no-hover" style={{ textAlign: 'center', padding: 40 }}>
              <Building2 size={40} style={{ color: 'var(--accent-primary)', margin: '0 auto 16px' }} />
              <h3 style={{ fontSize: 20, marginBottom: 8 }}>Manufacturers</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>Streamline production compliance</p>
            </div>
            <div className="glass-card no-hover" style={{ textAlign: 'center', padding: 40 }}>
              <Store size={40} style={{ color: 'var(--text-primary)', margin: '0 auto 16px' }} />
              <h3 style={{ fontSize: 20, marginBottom: 8 }}>Traders</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>Manage complex multi-source documentation</p>
            </div>
            <div className="glass-card no-hover" style={{ textAlign: 'center', padding: 40 }}>
              <FileText size={40} style={{ color: 'var(--status-info)', margin: '0 auto 16px' }} />
              <h3 style={{ fontSize: 20, marginBottom: 8 }}>Service Providers</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>Navigate digital delivery & forex rules</p>
            </div>
            <div className="glass-card no-hover" style={{ textAlign: 'center', padding: 40 }}>
              <Rocket size={40} style={{ color: 'var(--accent-secondary)', margin: '0 auto 16px' }} />
              <h3 style={{ fontSize: 20, marginBottom: 8 }}>First-time Exporters</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>Get guided step-by-step readiness</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Value / Benefits Section */}
      <section style={{ padding: '80px 40px', maxWidth: 1000, margin: '0 auto' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {[
            { title: 'Saves time', desc: 'Stop jumping between massive government portals and spreadsheets.' },
            { title: 'Simplifies export workflow', desc: 'Keep your Consultant tracking and checklists unified in one dashboard.' },
            { title: 'Provides personalized insights', desc: 'No generic advice. BI Tools output specifically for your product code.' },
            { title: 'Ensures compliance readiness', desc: 'Achieve zero-delay customs clearance with verified standard operating procedures.' }
          ].map((v, i) => (
            <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <CheckCircle2 size={24} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
              <div>
                <strong style={{ fontSize: 18, color: 'var(--text-primary)' }}>{v.title}: </strong>
                <span style={{ fontSize: 16, color: 'var(--text-secondary)' }}>{v.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. How it works */}
      <section style={{ padding: '80px 40px', background: 'var(--bg-tertiary)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 36, fontWeight: 700, marginBottom: 60 }}>How it works</h2>
          <div className="grid-4" style={{ gap: 20, position: 'relative' }}>
            {/* Connecting Line */}
            <div style={{
              position: 'absolute', top: 40, left: '12%', right: '12%', height: 2,
              background: 'var(--border-primary)', zIndex: 1
            }} className="hide-on-mobile" />
            
            {[
              { step: '01', title: 'Create account', desc: 'Sign up in under a minute.' },
              { step: '02', title: 'Complete profile', desc: 'Tell us about your business, goods, and targets.' },
              { step: '03', title: 'Unlock smart tools', desc: 'AI unlocks personalized insights and checklists.' },
              { step: '04', title: 'Export easily', desc: 'Follow your customized dashboard to success.' }
            ].map((s) => (
              <div key={s.step} style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{
                  width: 80, height: 80, borderRadius: '50%', background: 'var(--bg-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 24, fontWeight: 700, color: 'var(--accent-primary)', border: '2px solid var(--border-accent)',
                  marginBottom: 20
                }}>
                  {s.step}
                </div>
                <h3 style={{ fontSize: 20, marginBottom: 8 }}>{s.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Final CTA */}
      <section style={{ padding: '100px 20px', textAlign: 'center' }}>
        <div style={{
          maxWidth: 800, margin: '0 auto', background: 'linear-gradient(135deg, var(--bg-tertiary), rgba(6, 214, 160, 0.05))',
          padding: '60px 40px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-accent)'
        }}>
          <h2 style={{ fontSize: 36, fontWeight: 700, marginBottom: 20 }}>Ready to go global?</h2>
          <p style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 40 }}>
            Join thousands of modern businesses streamlining their export workflow.
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
            <Link href="/signup" className="btn btn-primary btn-lg">Create Free Account</Link>
          </div>
        </div>
      </section>

      <footer style={{
        padding: '40px',
        textAlign: 'center',
        borderTop: '1px solid var(--border-primary)',
        color: 'var(--text-tertiary)',
        fontSize: 14
      }}>
        © {new Date().getFullYear()} ExportMitra. All rights reserved.
      </footer>
    </div>
  );
}
