"use client";

import { Toaster as Sonner, ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--success-bg": "#10b981",
          "--success-text": "#ffffff",
          "--success-border": "#10b981",
        } as React.CSSProperties
      }
      toastOptions={{
        style: {
          background: 'var(--popover)',
          color: 'var(--popover-foreground)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
        },
        classNames: {
          success: 'bg-green-500 text-white border-green-500',
          error: 'bg-red-500 text-white border-red-500',
          warning: 'bg-orange-500 text-white border-orange-500',
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
