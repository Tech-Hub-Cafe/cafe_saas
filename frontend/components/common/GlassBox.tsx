'use client';

import { motion, MotionProps } from 'framer-motion';
import { ReactNode } from 'react';

interface GlassBoxProps {
  children: ReactNode;
  className?: string;
  motionProps?: MotionProps;
  hoverScale?: boolean;
  variant?: 'default' | 'sm' | 'lg' | 'xl' | 'intense' | 'subtle';
  style?: React.CSSProperties;
}

export default function GlassBox({ 
  children, 
  className = '', 
  motionProps,
  hoverScale = false,
  variant = 'default',
  style
}: GlassBoxProps) {
  const defaultMotionProps = hoverScale 
    ? { whileHover: { scale: 1.01 }, transition: { duration: 0.2 } }
    : {};

  const variantClass = variant !== 'default' ? `glass-box-${variant}` : '';
  const baseClass = 'glass-box';

  return (
    <motion.div
      className={`${baseClass} ${variantClass} ${className}`.trim()}
      style={style}
      {...defaultMotionProps}
      {...motionProps}
    >
      {children}
    </motion.div>
  );
}

