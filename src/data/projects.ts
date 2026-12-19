import {
  AudioLines,
  Box,
  FileText,
  Cuboid,
  MessagesSquare,
  ImagePlay,
  ScanEye,
  ScanFace,
  ScreenShare,
  Speech,
} from "lucide-react"
import resume from "@/assets/projects/boominresume-cover.png"
import reach from "@/assets/projects/boominreach-cover.png"
import thumbnailed from "@/assets/projects/thumbnailed-cover.png"
import moments from "@/assets/projects/paintablemoments-cover.png"

export const products = [
  {
    title: "Boomin’Resume",
    description: "Tailor a CV to a job description with AI.",
    image: resume,
    icon: FileText,
    url: "https://boominresume.com",
  },
  {
    title: "PaintableMoments",
    description: "Turn a photo into a 3D figurine kit to paint at home.",
    image: moments,
    icon: Cuboid,
    url: "https://paintablemoments.com",
  },
  {
    title: "Boomin’Reach",
    description: "Automate Instagram replies and direct messages.",
    image: reach,
    icon: MessagesSquare,
  },
  {
    title: "Thumbnailed",
    description: "Generate YouTube thumbnails from video footage.",
    image: thumbnailed,
    icon: ImagePlay,
  },
]

export const openSource = [
  {
    repo: "Unity-QuestVuforia",
    title: "Unity Quest Vuforia",
    description:
      "Track objects on Quest 3 with a custom camera driver for Vuforia.",
    icon: Box,
    stars: 68,
    forks: 24,
    tech: "C++",
  },
  {
    repo: "Unity-QuestConversationalAI",
    title: "Unity Quest Conversational AI",
    description:
      "Add real-time voice conversations to Quest apps with OpenAI and ElevenLabs.",
    icon: AudioLines,
    stars: 55,
    forks: 17,
    tech: "C#",
  },
  {
    repo: "Unity-QuestVisionStream",
    title: "Unity Quest Vision Stream",
    description:
      "Stream the Quest passthrough camera over WebRTC for computer vision.",
    icon: ScanEye,
    stars: 50,
    forks: 9,
    tech: "C#",
  },
  {
    repo: "EasyDemo",
    title: "EasyDemo",
    description: "Record and style screen captures on macOS.",
    icon: ScreenShare,
    stars: 36,
    forks: 7,
    tech: "Swift",
  },
  {
    repo: "rhubarb-lip-sync-wasm",
    title: "Rhubarb Lip Sync WASM",
    description:
      "Generate mouth animations from speech in the browser using WebAssembly.",
    icon: Speech,
    stars: 30,
    forks: 1,
    tech: "TypeScript",
  },
  {
    repo: "chat-avatar-ai",
    title: "Chat Avatar AI",
    description: "Talk to a language model through an animated 3D avatar.",
    icon: ScanFace,
    stars: 10,
    forks: 2,
    tech: "TypeScript",
    demo: "https://chat-avatar-ai.vercel.app",
  },
]
