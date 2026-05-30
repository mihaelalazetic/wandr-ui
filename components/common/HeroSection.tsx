'use client';

import { Button, Space } from 'antd';
import { ArrowRightOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';

export default function HeroSection() {
  const router = useRouter();

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #0f766e 0%, #115e59 100%)',
        color: '#ffffff',
        padding: '80px 24px',
        textAlign: 'center',
        minHeight: 500,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <h1 style={{ fontSize: '56px', fontWeight: 700, marginBottom: 24, lineHeight: 1.2 }}>
        Plan Your Perfect Trip in Minutes
      </h1>

      <p style={{ fontSize: '20px', marginBottom: 32, maxWidth: 600, opacity: 0.95 }}>
        Answer a few quick questions and let wandr create personalized itineraries tailored to your travel style.
      </p>

      <Space size="large">
        <Button
          type="primary"
          size="large"
          icon={<ArrowRightOutlined />}
          onClick={() => router.push('/trip')}
          style={{
            backgroundColor: '#d97706',
            borderColor: '#d97706',
            fontSize: 16,
            padding: '24px 48px',
            height: 'auto',
          }}
        >
          Start Planning
        </Button>
        <Button
          size="large"
          onClick={() => router.push('/dashboard')}
          style={{
            backgroundColor: 'transparent',
            color: '#ffffff',
            border: '2px solid #ffffff',
            fontSize: 16,
            padding: '22px 48px',
            height: 'auto',
          }}
        >
          View Sample Trips
        </Button>
      </Space>
    </div>
  );
}
