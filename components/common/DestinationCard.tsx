'use client';

import { Card, Button } from 'antd';
import { ArrowRightOutlined } from '@ant-design/icons';

interface DestinationCardProps {
  name: string;
  description: string;
  image: string;
  onClick?: () => void;
}

export default function DestinationCard({
  name,
  description,
  image,
  onClick,
}: DestinationCardProps) {
  return (
    <Card
      hoverable
      cover={
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: 200,
            overflow: 'hidden',
            backgroundImage: `url(${image})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
      }
      onClick={onClick}
      style={{
        borderRadius: 12,
        border: 'none',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        overflow: 'hidden',
        cursor: 'pointer',
      }}
    >
      <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8, color: '#1f2937' }}>
        {name}
      </h3>
      <p style={{ color: '#6b7280', marginBottom: 16, fontSize: 14 }}>
        {description}
      </p>
      <Button
        type="primary"
        icon={<ArrowRightOutlined />}
        style={{
          width: '100%',
          backgroundColor: '#0f766e',
          borderColor: '#0f766e',
        }}
      >
        Explore
      </Button>
    </Card>
  );
}
