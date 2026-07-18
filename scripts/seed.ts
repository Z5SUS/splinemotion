/**
 * Seeds sample products so the storefront has content before the admin panel exists.
 *
 * Usage:  npm run seed
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 *
 * Preview videos are the real Cloudinary clips from Assets/Videos/Links.txt.
 * Thumbnails in Assets/Videos/Thumbnails are uploaded to the public `previews`
 * bucket and the returned public URLs are stored on each product.
 * `file_path` is a placeholder — real deliverables are uploaded via the admin panel.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";

config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error(
    "Missing env. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local"
  );
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false },
});

const PREVIEWS_BUCKET = "previews";
const THUMBS_DIR = path.join("Assets", "Videos", "Thumbnails");

// Real preview videos (Cloudinary) from Assets/Videos/Links.txt.
const VIDEOS = [
  "https://res.cloudinary.com/dgnjma8lh/video/upload/v1784310855/AQOZRtUgLN7uGta_34iT0zxnJPN8-8g5uXwoiVH2lqLv87bWuElfosjTDCpyJIAf1RPK7FGf6wTSVTnwG2LQA1uFTqohKul3pJ3JKFc_oqlo19.mp4",
  "https://res.cloudinary.com/dgnjma8lh/video/upload/v1784310944/AQPHDSocSfvSf15wF3lQFxx-hpDmYX0R0G5IQrPI05Z95a5Ae_cJKTGhmwrHXuz5S7zLHp2fyJhfknypjn2SUTfbuk_NEM9gXmc2Ygk_gciaof.mp4",
  "https://res.cloudinary.com/dgnjma8lh/video/upload/v1784310997/AQNmMawf2Q2WBPalsOxAgoOWFBPw5epP6WAvNR86UH1rwjd2DZH_Cz9eHLnaS-xM0O_vxY5dgzigLAr27johJCWwr0u9p3SqBtY2TJw_yvijlq.mp4",
  "https://res.cloudinary.com/dgnjma8lh/video/upload/v1784311096/AQP9wgUtg9ePYSnR9fiY9iHsuMZ4-AGQaWIeSYe7EakhK9c9RPV79Z4qeKBvxde2UyS_RFuOjVX2LIeZsmiZCrqiG0QX40e7zRYUqDI_clnx7n.mp4",
  "https://res.cloudinary.com/dgnjma8lh/video/upload/v1784311165/AQNf37j_DWTAQwJ-ew4TiIqEIyl2lT5ysHfItFZbG1GBPODlY0hEef5PyEFp9A_vpcxX2mNA0lkZlK9zEJqukkrhvTWk801XECp8xZA_mdn8jl.mp4",
];

// Local thumbnail file for each product, in order. Mixed extensions on purpose.
const THUMB_FILES = ["1.png", "2.png", "3.png", "4.jpg", "5.png"];

type SeedProduct = {
  slug: string;
  title: string;
  description: string;
  price: number; // paise; 0 when is_free
  is_free: boolean;
  file_size: string;
  format: string;
  category: string;
  video_code: string;
  file_path: string;
  is_published: boolean;
};

const products: SeedProduct[] = [
  {
    slug: "kinetic-type-pack",
    title: "Kinetic Type Pack",
    description:
      "40+ animated typography presets built for fast social edits. Drag-and-drop text animators, fully controllable via essential graphics. Works with any font.",
    price: 149900,
    is_free: false,
    file_size: "820 MB",
    format: "After Effects 2023+",
    category: "ae_project",
    video_code: "SM-101",
    file_path: "samples/kinetic-type-pack.zip",
    is_published: true,
  },
  {
    slug: "glitch-transitions",
    title: "Glitch Transitions Vol. 1",
    description:
      "25 GPU-accelerated glitch and RGB-split transitions. Pre-rendered and project-file versions included so you can recolor and retime to taste.",
    price: 99900,
    is_free: false,
    file_size: "1.4 GB",
    format: "After Effects 2022+",
    category: "ae_project",
    video_code: "SM-102",
    file_path: "samples/glitch-transitions.zip",
    is_published: true,
  },
  {
    slug: "cinematic-sfx-pack",
    title: "Cinematic SFX Pack",
    description:
      "300 mastered sound effects: risers, impacts, whooshes, and UI ticks. 24-bit WAV, royalty-free for commercial use.",
    price: 79900,
    is_free: false,
    file_size: "640 MB",
    format: "WAV 24-bit",
    category: "sfx_pack",
    video_code: "SM-103",
    file_path: "samples/cinematic-sfx-pack.zip",
    is_published: true,
  },
  {
    slug: "3d-product-reveal",
    title: "3D Product Reveal Template",
    description:
      "Photorealistic product-reveal scene with studio lighting rig and camera moves. Swap your model and logo, hit render.",
    price: 199900,
    is_free: false,
    file_size: "2.1 GB",
    format: "After Effects 2024 + Element 3D",
    category: "ae_project",
    video_code: "SM-104",
    file_path: "samples/3d-product-reveal.zip",
    is_published: true,
  },
  {
    // A free product so the free checkout path has something to demo.
    slug: "starter-transitions-free",
    title: "Starter Transitions (Free)",
    description:
      "5 clean, ready-to-use transitions to try the workflow. Free download — no payment needed. Grab it and see how everything's delivered.",
    price: 0,
    is_free: true,
    file_size: "180 MB",
    format: "After Effects 2022+",
    category: "ae_project",
    video_code: "SM-100",
    file_path: "samples/starter-transitions-free.zip",
    is_published: true,
  },
];

function contentTypeFor(file: string): string {
  if (file.endsWith(".png")) return "image/png";
  if (file.endsWith(".jpg") || file.endsWith(".jpeg")) return "image/jpeg";
  if (file.endsWith(".webp")) return "image/webp";
  return "application/octet-stream";
}

/** Upload a local thumbnail to the previews bucket; return its public URL. */
async function uploadThumb(slug: string, file: string): Promise<string> {
  const localPath = path.join(THUMBS_DIR, file);
  const bytes = await readFile(localPath);
  const ext = file.slice(file.lastIndexOf(".") + 1);
  const remotePath = `thumbnails/${slug}.${ext}`;
  const { error } = await supabase.storage
    .from(PREVIEWS_BUCKET)
    .upload(remotePath, bytes, {
      contentType: contentTypeFor(file),
      upsert: true,
    });
  if (error) throw new Error(`Thumbnail upload failed (${file}): ${error.message}`);
  const { data } = supabase.storage.from(PREVIEWS_BUCKET).getPublicUrl(remotePath);
  return data.publicUrl;
}

async function main() {
  console.log(`Uploading ${THUMB_FILES.length} thumbnails to "${PREVIEWS_BUCKET}"...`);

  const rows = await Promise.all(
    products.map(async (p, i) => {
      const thumbnail_url = await uploadThumb(p.slug, THUMB_FILES[i]);
      return {
        ...p,
        thumbnail_url,
        video_preview_url: VIDEOS[i],
      };
    })
  );

  console.log(`Seeding ${rows.length} products...`);
  const { error } = await supabase
    .from("products")
    .upsert(rows, { onConflict: "slug" });

  if (error) {
    console.error("Seed failed:", error.message);
    process.exit(1);
  }
  console.log("Done. Products upserted with real preview media.");
}

main();
