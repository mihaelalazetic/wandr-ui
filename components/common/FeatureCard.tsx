'use client';

import { Card } from 'antd';

interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
}

export default function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <Card
      style={{
        textAlign: 'center',
        borderRadius: 12,
        border: 'none',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
        padding: 32,
      }}
    >
      <div style={{ fontSize: 48, marginBottom: 16 }}>
        {icon}
      </div>
      <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12, color: '#1f2937' }}>
        {title}
      </h3>
      <p style={{ color: '#6b7280', fontSize: 14, lineHeight: 1.6 }}>
        {description}
      </p>
    </Card>
  );
}
