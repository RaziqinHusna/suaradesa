import { Sector } from 'recharts';
import { COLORS } from '../constants/themeConstants';
import { JSX } from 'react';

export const getTimeAgoString = (createdAt: string): string => {
  const createdDate = new Date(createdAt);
  const now = new Date();
  const diffMs = now.getTime() - createdDate.getTime();
  const seconds = Math.floor(diffMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};

export const getStartDate = (period: string): Date | null => {
  const now = new Date();
  const start = new Date(now);

  switch (period) {
    case '24hours':
      start.setDate(now.getDate() - 1);
      return start;
    case 'thisWeek':
      const day = now.getDay() || 7;
      start.setDate(now.getDate() - day + 1);
      start.setHours(0, 0, 0, 0);
      return start;
    case 'thisMonth':
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      return start;
    case 'thisYear':
      start.setMonth(0);
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      return start;
    case 'allTime':
    default:
      return null;
  }
};

export const renderActiveShape = (props: any) : JSX.Element => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
  return (
    <Sector
      cx={cx}
      cy={cy}
      innerRadius={innerRadius}
      outerRadius={outerRadius + 8}
      startAngle={startAngle}
      endAngle={endAngle}
      fill={fill}
      stroke={COLORS.BLACK}
      strokeWidth={2}
    />
  );
};