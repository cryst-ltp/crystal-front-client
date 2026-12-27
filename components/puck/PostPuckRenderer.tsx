"use client";

import { Render, type Data } from "@measured/puck";
import { postPuckConfig, type PostComponentMap } from "@/lib/puck/post-config";
import { migratePuckData } from "@/components/puck/editor/migrate";

interface PostPuckRendererProps {
  data: Data<PostComponentMap>;
  className?: string;
}

export function PostPuckRenderer({
  data,
  className,
}: PostPuckRendererProps) {
  return (
    <div className={className}>
      <Render data={migratePuckData(data)} config={postPuckConfig} />
    </div>
  );
}
