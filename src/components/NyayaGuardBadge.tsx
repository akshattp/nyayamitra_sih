import React from 'react';
import { Shield, ShieldCheck, ShieldX, ShieldAlert } from 'lucide-react';
import Icon from '@/components/ui/AppIcon';


export type VerificationStatus = 'VERIFIED' | 'PARTIALLY_VERIFIED' | 'UNVERIFIED' | 'REJECTED';

interface NyayaGuardBadgeProps {
  status: VerificationStatus;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

const statusConfig: Record<VerificationStatus, {
  icon: React.ElementType;
  label: string;
  className: string;
  dotColor: string;
}> = {
  VERIFIED: {
    icon: ShieldCheck,
    label: 'Verified',
    className: 'badge badge-success',
    dotColor: 'bg-success',
  },
  PARTIALLY_VERIFIED: {
    icon: ShieldAlert,
    label: 'Partial',
    className: 'badge badge-warning',
    dotColor: 'bg-warning',
  },
  UNVERIFIED: {
    icon: Shield,
    label: 'Unverified',
    className: 'badge badge-neutral',
    dotColor: 'bg-muted-foreground',
  },
  REJECTED: {
    icon: ShieldX,
    label: 'Rejected',
    className: 'badge badge-error',
    dotColor: 'bg-error',
  },
};

export default function NyayaGuardBadge({ status, size = 'md', showLabel = true }: NyayaGuardBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;
  const iconSize = size === 'sm' ? 10 : size === 'lg' ? 16 : 12;

  return (
    <span className={config.className}>
      <Icon size={iconSize} />
      {showLabel && <span>{config.label}</span>}
    </span>
  );
}