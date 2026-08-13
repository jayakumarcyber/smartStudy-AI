"use client";

import { motion } from "framer-motion";
import { useEffect, useState, type ReactNode, type ComponentProps } from "react";

type MotionDivProps = ComponentProps<typeof motion.div>;

export function MotionDiv({ children, className, ...props }: MotionDivProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className={className}>{children as ReactNode}</div>;
  }

  return (
    <motion.div className={className} {...props}>
      {children}
    </motion.div>
  );
}
