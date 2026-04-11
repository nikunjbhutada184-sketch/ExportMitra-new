'use client';

import React, { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Ship, ArrowLeft, Star, Phone, Mail, CheckCircle2, Navigation } from 'lucide-react';
import ProfileGate from '@/components/layout/ProfileGate';

const MOCK_CHAS = [
  {
    id: 1,
    name: 'OceanGate Logistics India',
    rating: 4.8,
    reviews: 124,
    fees: '₹4,500 - ₹8,000 per shipment',
    expertise: ['Sea Freight', 'Customs Clearance', 'Bulk Cargo'],
    contactName: 'Rahul Sharma',
    phone: '+91 98765 43210',
    email: 'rahul@oceangate.in',
    avatar: 'OG',
  },
  {
    id: 2,
    name: 'Global Freight Forwarders',
    rating: 4.6,
    reviews: 89,
    fees: '₹3,500 - ₹6,000 per shipment',
    expertise: ['Air Freight', 'Multimodal', 'Perishables'],
    contactName: 'Sneha Patel',
    phone: '+91 99887 76655',
    email: 'sneha@globalfreight.com',
    avatar: 'GF',
  },
  {
    id: 3,
    name: 'Express Trade Consultants',
    rating: 4.9,
    reviews: 210,
    fees: '₹5,000 - ₹10,000 per shipment',
    expertise: ['Special Economic Zones', 'Heavy Machinery', 'Compliance'],
    contactName: 'Amit Verma',
    phone: '+91 91234 56789',
    email: 'amit@expresstrade.co.in',
    avatar: 'ET',
  }
];

function MatchChaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const port = searchParams.get('port') || 'Recommended Port';

  return (
    <>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button 
          onClick={() => router.back()} 
          className="btn btn-ghost" 
          style={{ padding: '8px', borderRadius: '50%' }}
        >
          <ArrowLeft size={24} />
        </button>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Navigation size={28} style={{ color: 'var(--accent-primary)' }} />
            Match CHA
          </h1>
          <p>Custom House Agents available for <strong>{port}</strong></p>
        </div>
      </div>

      <div className="animate-in" style={{
        background: 'linear-gradient(135deg, rgba(167,139,250,0.15), rgba(0,180,216,0.15))',
        border: '1px solid var(--accent-primary)', borderRadius: 'var(--radius-lg)',
        padding: '20px 24px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 16
      }}>
        <div style={{
          width: 48, height: 48, borderRadius: '50%', background: 'var(--bg-primary)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)'
        }}>
          <Ship size={24} />
        </div>
        <div>
          <h3 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 4px 0' }}>Assign a clearing agent for {port}</h3>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
            These vetted agents specialize in document compliance and routing for this destination.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 24 }}>
        {MOCK_CHAS.map((cha) => (
          <div key={cha.id} className="glass-card animate-in no-hover" style={{ display: 'flex', flexDirection: 'column', padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 20 }}>
              <div style={{
                width: 56, height: 56, borderRadius: '12px', background: 'var(--bg-tertiary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 20, fontWeight: 700, color: 'var(--text-primary)'
              }}>
                {cha.avatar}
              </div>
              <div>
                <h3 style={{ margin: '0 0 6px 0', fontSize: 18, fontWeight: 700 }}>{cha.name}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)' }}>
                  <Star size={14} style={{ color: '#f59e0b', fill: '#f59e0b' }} />
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{cha.rating}</span>
                  <span>({cha.reviews} reviews)</span>
                </div>
              </div>
            </div>

            <div style={{ flex: 1, marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <strong style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 4 }}>
                  Estimated Fees
                </strong>
                <span style={{ fontSize: 14, fontWeight: 500 }}>{cha.fees}</span>
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 6 }}>
                  Expertise
                </strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {cha.expertise.map(exp => (
                    <span key={exp} style={{ padding: '4px 10px', background: 'var(--bg-tertiary)', borderRadius: 999, fontSize: 12 }}>
                      {exp}
                    </span>
                  ))}
                </div>
              </div>
              <div style={{ marginTop: 8, paddingTop: 12, borderTop: '1px solid var(--border-primary)' }}>
                <strong style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 6 }}>
                  Contact Representative
                </strong>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 4 }}>
                  <Phone size={14} style={{ color: 'var(--text-secondary)' }} /> {cha.phone} ({cha.contactName})
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                  <Mail size={14} style={{ color: 'var(--text-secondary)' }} /> {cha.email}
                </div>
              </div>
            </div>

            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => {
              alert(`Assigning ${cha.name} to your shipment context...`);
            }}>
              <CheckCircle2 size={16} /> Assign CHA
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

export default function MatchChaPage() {
  return (
    <ProfileGate>
      <Suspense fallback={<div style={{ padding: 40, textAlign: 'center' }}>Loading CHA Data...</div>}>
        <MatchChaContent />
      </Suspense>
    </ProfileGate>
  );
}
