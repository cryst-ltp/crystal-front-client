"use client";

/**
 * Dynamic Header Component
 * Renders Puck header data or falls back to default header
 */

import { Render } from "@measured/puck";
import { puckConfig } from "@/lib/puck/config";
import { useEffect, useState } from "react";

interface DynamicHeaderProps {
  puckData: unknown;
  fallback: React.ReactNode;
}

export default function DynamicHeader({ puckData, fallback }: DynamicHeaderProps) {
  const [hasError, setHasError] = useState(false);

  // If there's an error during rendering, we catch it and show the fallback
  // Note: This won't catch SSR errors, but will catch hydration/client-side errors
  
  if (hasError) {
    return <>{fallback}</>;
  }

  const data = puckData as { content?: unknown[] } | null;
  
  if (data && Array.isArray(data.content) && data.content.length > 0) {
    try {
      return (
        <div className="puck-header-wrapper">
          <Render 
            data={data as Parameters<typeof Render>[0]["data"]} 
            config={puckConfig} 
          />
        </div>
      );
    } catch (error) {
      console.error("[DynamicHeader] Error rendering Puck data:", error);
      setHasError(true);
      return <>{fallback}</>;
    }
  }

  return <>{fallback}</>;
}
