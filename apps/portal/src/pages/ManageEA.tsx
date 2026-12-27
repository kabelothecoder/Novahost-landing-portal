import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROBOT_VOICES, DEFAULT_ROBOT_VOICE } from "@/lib/voices";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { RobotArtPreview } from "@/components/RobotArtPreview";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowLeft, Upload, Link, X, Bold, Italic, Eye, Palette, Film, Loader2,
  Save, RotateCcw, AlertTriangle, Sparkles, Layout, Settings
} from "lucide-react";
import { novaHost } from "@/integrations/novahost/client";
import { playNotificationSound } from "@/lib/notify";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/* Robot loop video. The app plays it as the robot's art on Classic, Focus
   Engine and Full-Bleed. The bucket enforces size and type too; duration only
   the browser can read, so it is checked here. */
const VIDEO_BUCKET = "robot-media";
const VIDEO_MAX_SECONDS = 8;
const VIDEO_MAX_BYTES = 10 * 1024 * 1024;
const VIDEO_TYPES = ["video/mp4", "video/quicktime"];

/** Resolves to the clip's length in seconds, read from its metadata. */
function readVideoDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    v.preload = "metadata";
    v.onloadedmetadata = () => { URL.revokeObjectURL(url); resolve(v.duration); };
    v.onerror = () => { URL.revokeObjectURL(url); reject(new Error("This video could not be read. Try exporting it as MP4.")); };
    v.src = url;
  });
}

/** The storage path of a URL in our bucket, or null for anything else. */
function videoPathOf(url: string): string | null {
  const marker = `/storage/v1/object/public/${VIDEO_BUCKET}/`;
  const i = url.indexOf(marker);
  return i < 0 ? null : decodeURIComponent(url.slice(i + marker.length));
}

const AVAILABLE_SYMBOLS = [
  "EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "XAGUSD", 
  "NAS100", "US30", "SPX500", "BTCUSD", "ETHUSD", "VIX"
];

/**
 * @description ManageEA component handles configuration of details (name, description, images, color theme) for a specific EA (product).
 */
export default function ManageEA() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoBusy, setVideoBusy] = useState(false);
  const [videoError, setVideoError] = useState("");

  // Form state
  const [name, setName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [symbols, setSymbols] = useState<string[]>([]);
  const [ttsScript, setTtsScript] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [accentColor, setAccentColor] = useState("#3b82f6");
  const [voiceId, setVoiceId] = useState("");
  const [voiceBusy, setVoiceBusy] = useState(false);
  const voiceAudio = useRef<HTMLAudioElement | null>(null);

  // Fish serves each public voice's sample as a short-lived signed URL, so it is fetched on click.
  const playVoice = async () => {
    voiceAudio.current?.pause();
    setVoiceBusy(true);
    try {
      const res = await fetch(`https://api.fish.audio/model/${voiceId || DEFAULT_ROBOT_VOICE}`);
      const url = (await res.json())?.samples?.[0]?.audio;
      if (!url) throw new Error("This voice has no sample.");
      voiceAudio.current = new Audio(url);
      await voiceAudio.current.play();
    } catch (err: any) {
      toast({ title: "Could not play sample", description: err.message, variant: "destructive" });
    } finally {
      setVoiceBusy(false);
    }
  };
  const [isActive, setIsActive] = useState(true);

  // Original state for dirty checking
  const [originalData, setOriginalData] = useState<{
    name: string;
    displayName: string;
    symbols: string[];
    ttsScript: string;
    description: string;
    imageUrl: string;
    accentColor: string;
    videoUrl: string;
  } | null>(null);

  const [formErrors, setFormErrors] = useState<{ name?: string; description?: string; image?: string }>({});

  const loadEA = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const { data: sessionData } = await novaHost.auth.getSession();
      if (!sessionData?.session) {
        setIsLoading(false);
        return;
      }
      const userId = sessionData.session.user.id;

      const { data, error } = await novaHost
        .from("expert_advisors")
        .select("*")
        .eq("id", id)
        .eq("user_id", userId)
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        toast({ title: "Not Found", description: "The requested EA does not exist.", variant: "destructive" });
        navigate("/manage");
        return;
      }

      setName(data.name || "");
      setDisplayName(data.display_name || "");
      setSymbols(Array.isArray(data.symbols) ? data.symbols : []);
      setTtsScript(data.tts_script || "");
      setDescription(data.description || "");
      setImageUrl(data.avatar_url || "");
      setAccentColor(data.accent_color || "#3b82f6");
      setVoiceId(data.voice_id || "");
      setVideoUrl(data.background_video_url || "");
      
      const loaded = {
        name: data.name || "",
        displayName: data.display_name || "",
        symbols: Array.isArray(data.symbols) ? data.symbols : [],
        ttsScript: data.tts_script || "",
        description: data.description || "",
        imageUrl: data.avatar_url || "",
        accentColor: data.accent_color || "#3b82f6",
        videoUrl: data.background_video_url || "",
      };
      setOriginalData(loaded);
    } catch (err: any) {
      console.error(err);
      toast({ title: "Error Loading EA", description: err.message, variant: "destructive" });
      navigate("/manage");
    } finally {
      setIsLoading(false);
    }
  }, [id, navigate, toast]);

  useEffect(() => {
    loadEA();
  }, [loadEA]);

  const hasUnsavedChanges = originalData ? (
    name !== originalData.name ||
    displayName !== originalData.displayName ||
    JSON.stringify([...symbols].sort()) !== JSON.stringify([...originalData.symbols].sort()) ||
    ttsScript !== originalData.ttsScript ||
    description !== originalData.description ||
    imageUrl !== originalData.imageUrl ||
    accentColor !== originalData.accentColor ||
    videoUrl !== originalData.videoUrl
  ) : false;

  const handleReset = () => {
    if (originalData) {
      setName(originalData.name);
      setDisplayName(originalData.displayName);
      setSymbols(originalData.symbols);
      setTtsScript(originalData.ttsScript);
      setDescription(originalData.description);
      setImageUrl(originalData.imageUrl);
      setAccentColor(originalData.accentColor);
      setVideoUrl(originalData.videoUrl);
      setVideoError("");
      setFormErrors({});
      toast({ description: "Form fields reset to original settings." });
    }
  };

  const validateForm = (): boolean => {
    const errors: { name?: string; description?: string; image?: string } = {};
    if (!name.trim()) errors.name = "EA Name is required.";
    if (name.trim().length < 2) errors.name = "Name must be at least 2 characters.";
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || !id) {
      playNotificationSound();
      return;
    }

    setIsSaving(true);
    try {
      const { data: sessionData } = await novaHost.auth.getSession();
      const userId = sessionData?.session?.user.id;
      if (!userId) throw new Error("No active session found.");

      const { error } = await novaHost
        .from("expert_advisors")
        .update({
          name: name.trim(),
          display_name: displayName.trim(),
          symbols: symbols,
          tts_script: ttsScript.trim(),
          description: description.trim(),
          avatar_url: imageUrl.trim(),
          accent_color: accentColor,
          voice_id: voiceId || null,
          background_video_url: videoUrl || null,
        })
        .eq("id", id)
        .eq("user_id", userId);

      if (error) throw error;

      toast({ title: "Success", description: "Expert Advisor details updated successfully." });
      setOriginalData({
        name: name.trim(),
        displayName: displayName.trim(),
        symbols: symbols,
        ttsScript: ttsScript.trim(),
        description: description.trim(),
        imageUrl: imageUrl.trim(),
        accentColor: accentColor,
        videoUrl: videoUrl
      });
      // The replaced clip is no longer referenced; tidy it away. Best effort:
      // a leftover file costs storage, not correctness.
      const oldPath = originalData?.videoUrl ? videoPathOf(originalData.videoUrl) : null;
      if (oldPath && originalData?.videoUrl !== videoUrl) {
        novaHost.storage.from(VIDEO_BUCKET).remove([oldPath]).catch(() => {});
      }
      playNotificationSound();
    } catch (err: any) {
      console.error(err);
      toast({ title: "Save Failed", description: err.message, variant: "destructive" });
      playNotificationSound();
    } finally {
      setIsSaving(false);
    }
  };

  // Image Upload Handlers (converts image file to Base64 data URI)
  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid File", description: "Only image files are supported.", variant: "destructive" });
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setImageUrl(result);
    };
    reader.readAsDataURL(file);
  };

  // Loop video: checked, then uploaded straight away so Save only writes the link.
  const handleVideoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !id) return;
    setVideoError("");

    if (!VIDEO_TYPES.includes(file.type)) {
      setVideoError("Use an MP4 or MOV file. Those are what iPhones play.");
      return;
    }
    if (file.size > VIDEO_MAX_BYTES) {
      setVideoError(`This clip is ${(file.size / 1048576).toFixed(1)} MB. Keep it under 10 MB.`);
      return;
    }

    setVideoBusy(true);
    try {
      const seconds = await readVideoDuration(file);
      if (!isFinite(seconds) || seconds > VIDEO_MAX_SECONDS + 0.25) {
        setVideoError(`This clip is ${Math.round(seconds)} seconds. Keep it to ${VIDEO_MAX_SECONDS} or less.`);
        return;
      }

      const { data: sessionData } = await novaHost.auth.getSession();
      const userId = sessionData?.session?.user.id;
      if (!userId) throw new Error("Your session has ended. Sign in again.");

      const ext = file.type === "video/quicktime" ? "mov" : "mp4";
      const path = `${userId}/${id}/${Date.now()}.${ext}`;
      const { error } = await novaHost.storage
        .from(VIDEO_BUCKET)
        .upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
      if (error) throw error;

      // A clip uploaded and then replaced before saving is never referenced.
      const prev = videoPathOf(videoUrl);
      if (prev && videoUrl !== originalData?.videoUrl) {
        novaHost.storage.from(VIDEO_BUCKET).remove([prev]).catch(() => {});
      }
      setVideoUrl(novaHost.storage.from(VIDEO_BUCKET).getPublicUrl(path).data.publicUrl);
      toast({ description: "Video uploaded. Save to publish it to the app." });
    } catch (err: any) {
      console.error(err);
      setVideoError(err?.message || "The upload failed. Try again.");
    } finally {
      setVideoBusy(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
        <div className="flex items-center gap-3">
          <Skeleton className="w-10 h-10 rounded-xl" />
          <div>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
        <Card className="glass-card border-border">
          <CardContent className="p-8 space-y-6">
            <Skeleton className="h-40 w-full rounded-2xl" />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
      {/* Navigation Header */}
      <div className="flex items-center gap-4">
        <Button 
          variant="outline" 
          size="icon" 
          className="rounded-xl bg-foreground/5 border-border hover:bg-foreground/5 hover:border-border text-foreground transition-all shrink-0"
          onClick={() => navigate("/manage")}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono tracking-widest text-primary uppercase bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
              EA Profile Configuration
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mt-1">{name || "Configure EA"}</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Customize images, settings, parameter overrides, and public descriptions</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Visuals & Theme */}
        <div className="lg:col-span-1 space-y-6">
          {/* Accent color & Info */}
          <Card className="glass-card border-border overflow-hidden">
            <CardHeader className="p-5 border-b border-border ">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
                <Palette className="w-4 h-4 text-primary" /> Visual Branding
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="color-picker" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Accent Theme Color</Label>
                <div className="flex gap-3">
                  <Input
                    id="color-picker"
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-12 h-10 p-0 rounded-lg border border-border bg-transparent cursor-pointer"
                  />
                  <Input
                    type="text"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    placeholder="#3b82f6"
                    className="flex-1 bg-foreground/5 border-border text-foreground font-mono text-sm uppercase"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status Override</Label>
                <div className="flex items-center justify-between p-3 bg-foreground/5 border border-border rounded-xl">
                  <span className="text-xs text-foreground/80">Visible for licensing</span>
                  <Switch 
                    checked={isActive} 
                    onCheckedChange={setIsActive} 
                    className="data-[state=checked]:bg-primary"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Media uploader */}
          <Card className="glass-card border-border overflow-hidden">
            <CardHeader className="p-5 border-b border-border">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
                <Upload className="w-4 h-4 text-secondary" /> Media & Logo
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              {/* Dropzone */}
              <div
                className={`relative border border-dashed rounded-xl p-4 transition-all duration-200 text-center ${
                  dragActive ? "border-primary bg-primary/5" : "border-border hover:border-border"
                }`}
                onDrop={handleDrop}
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={(e) => { e.preventDefault(); setDragActive(false); }}
              >
                <Upload className="w-5 h-5 text-muted-foreground mx-auto mb-2" />
                <p className="text-xs text-foreground/80 font-medium">Drag EA image here</p>
                <button
                  type="button"
                  className="text-[10px] text-primary underline mt-1 block w-full text-center"
                  onClick={() => fileInputRef.current?.click()}
                >
                  or click to select
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInput}
                  className="hidden"
                />
              </div>

              {/* URL fallback */}
              <div className="space-y-1.5">
                <Label htmlFor="image-url" className="text-xs text-muted-foreground">Image URL</Label>
                <div className="relative">
                  <Input
                    id="image-url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className="bg-foreground/5 border-border text-foreground text-xs pl-8"
                  />
                  <Link className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-3" />
                  {imageUrl && (
                    <button
                      type="button"
                      className="absolute right-2.5 top-3 text-muted-foreground hover:text-foreground"
                      onClick={() => setImageUrl("")}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Live preview — renders the art exactly as the app will, so the
                  mentor sees the crop, accent tint and scrim before saving.
                  Always shown: with no image it previews the initials fallback,
                  which is what buyers actually get. */}
              <div className="rounded-xl border border-border bg-foreground/5 p-3">
                <div className="mb-2.5 flex items-center justify-between">
                  <Label className="text-xs text-muted-foreground">In the app</Label>
                  {imageUrl && (
                    <Button
                      variant="ghost"
                      size="sm"
                      type="button"
                      onClick={() => setImageUrl("")}
                      className="h-6 px-2 text-[10px] text-muted-foreground hover:text-foreground"
                    >
                      Clear image
                    </Button>
                  )}
                </div>
                <RobotArtPreview
                  imageUrl={imageUrl}
                  accentColor={accentColor}
                  displayName={displayName || name}
                />
              </div>
            </CardContent>
          </Card>

          {/* Loop video */}
          <Card className="glass-card border-border overflow-hidden">
            <CardHeader className="p-5 border-b border-border">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
                <Film className="w-4 h-4 text-secondary" /> Loop video
              </CardTitle>
              <CardDescription className="text-xs">
                Plays silently on repeat as your robot's art in the app. Up to {VIDEO_MAX_SECONDS} seconds, MP4 or MOV, under 10 MB. Your image still shows while the robot is stopped, and on phones with motion turned down.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5 space-y-3">
              {videoUrl ? (
                <div className="rounded-xl overflow-hidden border border-border bg-black">
                  <video src={videoUrl} poster={imageUrl || undefined} autoPlay loop muted playsInline className="w-full aspect-[3/4] object-cover" />
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No video yet. The app shows your image.</p>
              )}
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" disabled={videoBusy} onClick={() => videoInputRef.current?.click()} className="flex-1">
                  {videoBusy ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <Upload className="w-3.5 h-3.5 mr-1.5" />}
                  {videoBusy ? "Uploading" : videoUrl ? "Replace video" : "Upload video"}
                </Button>
                {videoUrl && (
                  <Button type="button" variant="ghost" size="sm" disabled={videoBusy} onClick={() => { setVideoUrl(""); setVideoError(""); }}>
                    Remove
                  </Button>
                )}
              </div>
              <input ref={videoInputRef} type="file" accept="video/mp4,video/quicktime" onChange={handleVideoFile} className="hidden" />
              {videoError && (
                <p className="text-xs text-destructive flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5" /> {videoError}</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column: Main fields & Markdown Editor */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="glass-card border-border">
            <CardContent className="p-6 space-y-6">
              
              {/* Name field */}
              <div className="space-y-2">
                <Label htmlFor="ea-name" className="text-sm font-semibold text-foreground">Expert Advisor Name</Label>
                <Input
                  id="ea-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. SMC Trend Rider"
                  className={`bg-foreground/5 border-border text-foreground ${formErrors.name ? "border-rose-500/50" : ""}`}
                />
                {formErrors.name && (
                  <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> {formErrors.name}
                  </p>
                )}
              </div>

              {/* Display Name field */}
              <div className="space-y-2">
                <Label htmlFor="ea-display-name" className="text-sm font-semibold text-foreground">Display Name</Label>
                <Input
                  id="ea-display-name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. SMC Trend Rider Pro"
                  className="bg-foreground/5 border-border text-foreground"
                />
              </div>

              {/* Allowed Trading Symbols/Quotes (Dynamic Tag Input) */}
              <div className="space-y-3 pt-2">
                <Label htmlFor="custom-symbol-input" className="text-sm font-semibold text-foreground">Allowed Trading Symbols/Quotes</Label>
                
                {/* Active Tags */}
                <div className="flex flex-wrap gap-2 min-h-10 p-3 bg-foreground/5 border border-border rounded-xl">
                  {symbols.length === 0 ? (
                    <span className="text-xs text-muted-foreground italic self-center">No symbols configured. (All symbols allowed)</span>
                  ) : (
                    symbols.map(sym => (
                      <Badge 
                        key={sym} 
                        className="bg-primary hover:bg-primary/80 text-primary-foreground flex items-center gap-1 pl-2.5 pr-1.5 py-1 rounded-lg border border-primary/20"
                      >
                        <span className="text-xs font-mono font-bold">{sym}</span>
                        <button 
                          type="button" 
                          onClick={() => setSymbols(prev => prev.filter(s => s !== sym))}
                          className="hover:bg-foreground/5 rounded-md p-0.5 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))
                  )}
                </div>

                {/* Input to add custom quote */}
                <div className="flex gap-2">
                  <Input 
                    id="custom-symbol-input"
                    placeholder="Enter custom symbol (e.g. GBPUSD)"
                    className="bg-foreground/5 border-border text-foreground text-xs font-mono"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        // Case is kept as typed: brokers like Deriv list "Volatility 75 Index",
                        // and an upper-cased copy no longer matches the broker's own name.
                        const val = e.currentTarget.value.trim();
                        if (val && !symbols.some(s => s.toLowerCase() === val.toLowerCase())) {
                          setSymbols(prev => [...prev, val]);
                          e.currentTarget.value = "";
                        }
                      }
                    }}
                  />
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="border-border bg-foreground/5 text-xs text-foreground hover:bg-foreground/5 shrink-0 px-4"
                    onClick={() => {
                      const input = document.getElementById("custom-symbol-input") as HTMLInputElement;
                      if (input) {
                        const val = input.value.trim();
                        if (val && !symbols.some(s => s.toLowerCase() === val.toLowerCase())) {
                          setSymbols(prev => [...prev, val]);
                          input.value = "";
                        }
                      }
                    }}
                  >
                    Add
                  </Button>
                </div>

                {/* Quick select / Suggested Symbols */}
                <div className="space-y-1">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Suggested Symbols</span>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {AVAILABLE_SYMBOLS.map(sym => {
                      const isSelected = symbols.includes(sym);
                      return (
                        <button
                          key={sym}
                          type="button"
                          disabled={isSelected}
                          className={`text-xs font-mono font-semibold px-2 py-1 rounded-md border transition-all ${
                            isSelected 
                              ? "bg-primary/20 border-primary/30 text-primary-foreground/50 opacity-50 cursor-not-allowed" 
                              : "border-border text-foreground/70 hover:bg-foreground/5 hover:text-foreground"
                          }`}
                          onClick={() => {
                            if (!symbols.includes(sym)) {
                              setSymbols(prev => [...prev, sym]);
                            }
                          }}
                        >
                          +{sym}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Robot voice: what users hear when this robot speaks */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="ea-voice" className="text-sm font-semibold text-foreground">Robot Voice</Label>
                  <button type="button" onClick={playVoice} disabled={voiceBusy} className="text-xs text-foreground underline disabled:opacity-50">
                    {voiceBusy ? "Loading…" : "▶ Play sample"}
                  </button>
                </div>
                <select
                  id="ea-voice"
                  value={voiceId}
                  onChange={(e) => setVoiceId(e.target.value)}
                  className="w-full h-10 rounded-md bg-foreground/5 border border-border text-foreground text-sm px-3"
                >
                  <option value="" className="bg-background text-foreground">Default NovaHost robot voice</option>
                  {ROBOT_VOICES.map((v) => (
                    <option key={v.id} value={v.id} className="bg-background text-foreground">{v.name} · {v.desc}</option>
                  ))}
                </select>
                <p className="text-[10px] text-muted-foreground">Every user of this robot hears this voice.</p>
              </div>

              {/* Custom TTS Announcement */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="ea-tts-script" className="text-sm font-semibold text-foreground">Custom TTS Announcement</Label>
                  <span className="text-[10px] text-muted-foreground italic">Speaks aloud on mobile app load</span>
                </div>
                <Textarea
                  id="ea-tts-script"
                  value={ttsScript}
                  onChange={(e) => setTtsScript(e.target.value)}
                  placeholder="e.g., Wakanda AI has optimized liquidity and is ready to execute trades."
                  rows={3}
                  className="bg-foreground/5 border-border text-foreground text-sm"
                />
              </div>

              {/* Markdown description tabs */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-foreground">Public Description</Label>
                <Tabs defaultValue="editor" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 bg-foreground/5 border border-border rounded-xl p-1">
                    <TabsTrigger value="editor" className="rounded-lg text-xs">Editor</TabsTrigger>
                    <TabsTrigger value="preview" className="rounded-lg text-xs flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> Preview</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="editor" className="mt-3 space-y-2">
                    <div className="flex flex-wrap gap-1 p-1 bg-foreground/5 border border-border rounded-lg items-center text-xs">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="w-7 h-7 hover:bg-foreground/5"
                        onClick={() => {
                          const ta = document.getElementById("ea-desc-textarea") as HTMLTextAreaElement;
                          if (ta) {
                            const start = ta.selectionStart;
                            const end = ta.selectionEnd;
                            const val = ta.value;
                            setDescription(val.substring(0, start) + `**${val.substring(start, end)}**` + val.substring(end));
                          }
                        }}
                      >
                        <Bold className="w-3.5 h-3.5 text-foreground" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="w-7 h-7 hover:bg-foreground/5"
                        onClick={() => {
                          const ta = document.getElementById("ea-desc-textarea") as HTMLTextAreaElement;
                          if (ta) {
                            const start = ta.selectionStart;
                            const end = ta.selectionEnd;
                            const val = ta.value;
                            setDescription(val.substring(0, start) + `*${val.substring(start, end)}*` + val.substring(end));
                          }
                        }}
                      >
                        <Italic className="w-3.5 h-3.5 text-foreground" />
                      </Button>
                      <Separator orientation="vertical" className="h-4 bg-foreground/5 mx-1" />
                      <span className="text-[10px] text-muted-foreground">Markdown syntax supported</span>
                    </div>
                    
                    <Textarea
                      id="ea-desc-textarea"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Explain features, risk limits, optimal timeframes, pairs..."
                      rows={8}
                      className="bg-foreground/5 border-border text-foreground text-sm resize-none"
                    />
                  </TabsContent>

                  <TabsContent value="preview" className="mt-3">
                    <div className="p-4 rounded-xl border border-border bg-foreground/5 min-h-[200px] text-sm overflow-y-auto max-h-[300px]">
                      {description ? (
                        <div className="prose prose-sm dark:prose-invert text-foreground/80 [&>h1]:text-foreground [&>h2]:text-foreground [&>h3]:text-foreground [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {description}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        <p className="text-muted-foreground italic text-xs">No description text written yet.</p>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </div>

              {/* Footer controls */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-border">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="border-border bg-foreground/5 hover:bg-foreground/5 text-foreground rounded-xl"
                    disabled={!hasUnsavedChanges || isSaving}
                    onClick={handleReset}
                  >
                    <RotateCcw className="w-4 h-4 mr-2" /> Reset
                  </Button>
                </div>
                <Button
                  type="submit"
                  className="bg-primary text-primary-foreground rounded-xl shadow-lg shadow-primary/25 disabled:opacity-50 flex items-center gap-2"
                  disabled={!hasUnsavedChanges || isSaving}
                >
                  {isSaving ? (
                    <>Saving...</>
                  ) : (
                    <>
                      <Save className="w-4 h-4" /> Save Changes
                    </>
                  )}
                </Button>
              </div>

            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
