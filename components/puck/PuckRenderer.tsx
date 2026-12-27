/**
 * Puck Renderer Component
 * Renders Puck content on the frontend
 */

"use client";

import { Render } from "@measured/puck";
import { PuckData } from "@/lib/puck/types";
import { puckConfig } from "@/lib/puck/config";
import { migratePuckData } from "@/components/puck/editor/migrate";

import { useEffect, useMemo } from "react";
import { useDispatch } from "react-redux";
import { setPageContext, clearPageContext } from "@/lib/redux/slices/pageContextSlice";

interface PuckRendererProps {
  data: PuckData | string | null;
  className?: string;
}

export function PuckRenderer({ data, className }: PuckRendererProps) {
  const dispatch = useDispatch();

  // Parse data if it's a string (from database)
  // Older saved pages may use legacy block shapes — convert them before rendering
  const puckData: PuckData | null = useMemo(
    () => migratePuckData(typeof data === "string" ? JSON.parse(data) : data),
    [data]
  );

  useEffect(() => {
    if (puckData?.root?.props) {
      const { site_id, location_id } = puckData.root.props as any;
      dispatch(setPageContext({ 
        site_id: site_id || null, 
        location_id: location_id || null,
        page_id: null // Could add page_id if available
      }));
    }
    
    return () => {
      dispatch(clearPageContext());
    };
  }, [puckData, dispatch]);

  if (!puckData || !puckData.content || (Array.isArray(puckData.content) && puckData.content.length === 0)) {
    return null;
  }

  return (
    <div className={className}>
      <Render data={puckData} config={puckConfig} />
    </div>
  );
}

export default PuckRenderer;
