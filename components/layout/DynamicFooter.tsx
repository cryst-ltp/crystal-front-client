"use client";

/**
 * Dynamic Footer Component
 * Renders Puck footer data or falls back to default footer
 */

import { Render } from "@measured/puck";
import { puckConfig } from "@/lib/puck/config";
import { useState } from "react";

interface DynamicFooterProps {
  puckData: unknown;
  fallback: React.ReactNode;
}

export default function DynamicFooter({ puckData, fallback }: DynamicFooterProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return <>{fallback}</>;
  }

  const data = puckData as { content?: unknown[] } | null;
  
  if (data && Array.isArray(data.content) && data.content.length > 0) {
    try {
      return (
        <div className="puck-footer-wrapper">
          <Render 
            data={data as Parameters<typeof Render>[0]["data"]} 
            config={puckConfig} 
          />
        </div>
      );
    } catch (error) {
      console.error("[DynamicFooter] Error rendering Puck data:", error);
      setHasError(true);
      return <>{fallback}</>;
    }
  }
  
  return <>{fallback}</>;
}
