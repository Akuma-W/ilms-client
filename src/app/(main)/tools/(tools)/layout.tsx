'use client';

import { ChevronLeft } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background py-10 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-8"
        >
          <Link
            href="/tools"
            className="inline-flex text-sm items-center gap-2 text-muted-foreground hover:text-galaxy-blue dark:hover:text-blue-400 transition-colors font-medium"
          >
            <ChevronLeft className="w-5 h-5" />
            Quay lại bộ công cụ
          </Link>
        </motion.div>

        {children}
      </div>
    </div>
  );
}
