/**
 * Puck Editor Configuration for Blog Posts
 * Post-specific components only
 */

import { Config } from "@measured/puck";
import { ComponentConfig } from "@measured/puck";

// Import post-specific component configs
import { PostHeaderConfig } from "@/components/puck/PostHeader/config";
import { AuthorBioConfig } from "@/components/puck/AuthorBio/config";
import { TableOfContentsConfig } from "@/components/puck/TableOfContents/config";
import { RelatedPostsConfig } from "@/components/puck/RelatedPosts/config";
import { ShareButtonsConfig } from "@/components/puck/ShareButtons/config";
import { CalloutConfig } from "@/components/puck/Callout/config";
import { QuoteConfig } from "@/components/puck/Quote/config";
import { CodeBlockConfig } from "@/components/puck/CodeBlock/config";

// Import general content components
import { ContentBlockConfig } from "@/components/puck/ContentBlock/config";
import { ImageBlockConfig } from "@/components/puck/ImageBlock/config";
import { VideoSectionConfig } from "@/components/puck/VideoSection/config";
import { DividerBlockConfig } from "@/components/puck/DividerBlock/config";
import { SpacingBlockConfig } from "@/components/puck/SpacingBlock/config";
import { CTABlockConfig } from "@/components/puck/CTABlock/config";
import {
  ButtonBlockConfig,
  ColumnBlockConfig,
  ContainerBlockConfig,
  HeadingBlockConfig,
  RowBlockConfig,
  SectionBlockConfig,
  TableBlockConfig,
} from "@/components/puck/BasicBlocks/config";

/**
 * Post-specific Component Map
 */
export interface PostComponentMap {
  PostHeader: typeof PostHeaderConfig extends ComponentConfig<infer P> ? P : never;
  AuthorBio: typeof AuthorBioConfig extends ComponentConfig<infer P> ? P : never;
  TableOfContents: typeof TableOfContentsConfig extends ComponentConfig<infer P> ? P : never;
  RelatedPosts: typeof RelatedPostsConfig extends ComponentConfig<infer P> ? P : never;
  ShareButtons: typeof ShareButtonsConfig extends ComponentConfig<infer P> ? P : never;
  Callout: typeof CalloutConfig extends ComponentConfig<infer P> ? P : never;
  Quote: typeof QuoteConfig extends ComponentConfig<infer P> ? P : never;
  CodeBlock: typeof CodeBlockConfig extends ComponentConfig<infer P> ? P : never;
  ContentBlock: typeof ContentBlockConfig extends ComponentConfig<infer P> ? P : never;
  ImageBlock: typeof ImageBlockConfig extends ComponentConfig<infer P> ? P : never;
  VideoSection: typeof VideoSectionConfig extends ComponentConfig<infer P> ? P : never;
  DividerBlock: typeof DividerBlockConfig extends ComponentConfig<infer P> ? P : never;
  SpacingBlock: typeof SpacingBlockConfig extends ComponentConfig<infer P> ? P : never;
  CTABlock: typeof CTABlockConfig extends ComponentConfig<infer P> ? P : never;
  HeadingBlock: typeof HeadingBlockConfig extends ComponentConfig<infer P> ? P : never;
  ButtonBlock: typeof ButtonBlockConfig extends ComponentConfig<infer P> ? P : never;
  TableBlock: typeof TableBlockConfig extends ComponentConfig<infer P> ? P : never;
  ContainerBlock: typeof ContainerBlockConfig extends ComponentConfig<infer P> ? P : never;
  SectionBlock: typeof SectionBlockConfig extends ComponentConfig<infer P> ? P : never;
  RowBlock: typeof RowBlockConfig extends ComponentConfig<infer P> ? P : never;
  ColumnBlock: typeof ColumnBlockConfig extends ComponentConfig<infer P> ? P : never;
}

/**
 * Puck Configuration for Blog Posts
 */
export const postPuckConfig: Config<PostComponentMap> = {
  components: {
    // Post-specific components
    PostHeader: PostHeaderConfig,
    AuthorBio: AuthorBioConfig,
    TableOfContents: TableOfContentsConfig,
    RelatedPosts: RelatedPostsConfig,
    ShareButtons: ShareButtonsConfig,
    Callout: CalloutConfig,
    Quote: QuoteConfig,
    CodeBlock: CodeBlockConfig,

    // General content components
    ContentBlock: ContentBlockConfig,
    ImageBlock: ImageBlockConfig,
    VideoSection: VideoSectionConfig,
    DividerBlock: DividerBlockConfig,
    SpacingBlock: SpacingBlockConfig,
    CTABlock: CTABlockConfig,
    HeadingBlock: HeadingBlockConfig,
    ButtonBlock: ButtonBlockConfig,
    TableBlock: TableBlockConfig,
    ContainerBlock: ContainerBlockConfig,
    SectionBlock: SectionBlockConfig,
    RowBlock: RowBlockConfig,
    ColumnBlock: ColumnBlockConfig,
  },
  categories: {
    "Post Elements": {
      title: "Post Elements",
      components: [
        "PostHeader",
        "AuthorBio",
        "TableOfContents",
        "RelatedPosts",
        "ShareButtons",
      ],
    },
    "Content Blocks": {
      title: "Content Blocks",
      components: [
        "HeadingBlock",
        "ContentBlock",
        "ImageBlock",
        "TableBlock",
        "VideoSection",
        "Callout",
        "Quote",
        "CodeBlock",
      ],
    },
    "Layout": {
      title: "Layout",
      components: [
        "SectionBlock",
        "ContainerBlock",
        "RowBlock",
        "ColumnBlock",
        "DividerBlock",
        "SpacingBlock",
      ],
    },
    "Buttons & Links": {
      title: "Buttons & Links",
      components: ["ButtonBlock", "CTABlock"],
    },
  },
  root: {
    defaultProps: {
      title: "",
      meta: {
        color: "#000",
        font: "var(--font-barlow)",
      },
    },
  },
};

export default postPuckConfig;
