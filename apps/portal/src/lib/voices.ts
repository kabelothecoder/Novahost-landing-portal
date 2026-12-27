/**
 * The robot voices a mentor can pick, all public Fish Audio models.
 * `id` is stored in `expert_advisors.voice_id`; `voice-turn` passes it to Fish
 * as `reference_id`. Null keeps the default NovaHost robot voice.
 * Names are ours: several Fish titles are celebrity or game clones, which were left out.
 */
/** Must match ROBOT_VOICE in voice-turn. */
export const DEFAULT_ROBOT_VOICE = "7a18a1851d2649108c48ec9f2c80eb2c";

export const ROBOT_VOICES: { id: string; name: string; desc: string }[] = [
  { id: "c5f56a6cc2ec4fa8920cb4c5889a3fb7", name: "Atlas", desc: "Male · calm, crisp, professional" },
  { id: "536d3a5e000945adb7038665781a4aca", name: "Ethan", desc: "Male · clear, authoritative" },
  { id: "9032b5f2e2554b5a957ad655c052af16", name: "Sterling", desc: "Male · deep, measured" },
  { id: "bf322df2096a46f18c579d0baa36f41d", name: "Adrian", desc: "Male · deep, serious, dramatic" },
  { id: "79d0bd3e4e5444b18f7b6d89b5927bf1", name: "Jordan", desc: "Male · confident, motivational" },
  { id: "e686ae649ee44f219a108aacba206c1a", name: "Marcus", desc: "Male · calm storyteller" },
  { id: "802e3bc2b27e49c2995d23ef70e6ac89", name: "Blaze", desc: "Male · young, energetic" },
  { id: "fb7ec16ca51a45a5a4db881244d7990a", name: "Coach", desc: "Male · confident announcer" },
  { id: "9a9cf47702da476aa4629e2506d4a857", name: "Hannah", desc: "Female · confident, clear" },
  { id: "e3cd384158934cc9a01029cd7d278634", name: "Laura", desc: "Female · warm, calm" },
  { id: "c2623f0c075b4492ac367989aee1576f", name: "Paula", desc: "Female · professional, confident" },
  { id: "f6a19fe5ab494e1fa51bb1476d583a44", name: "Abby", desc: "Female · smooth, American" },
  { id: "8906b5268cae414fb9b8d3da6e84413d", name: "Nova", desc: "Female · measured storyteller" },
  { id: "0af969cba6c24e74b5600d6df78e8975", name: "Victoria", desc: "Female · authoritative narrator" },
  { id: "b545c585f631496c914815291da4e893", name: "Zara", desc: "Female · bright, friendly" },
];
