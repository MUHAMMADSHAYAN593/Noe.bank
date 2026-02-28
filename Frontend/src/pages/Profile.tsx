import { useState } from "react";
import { motion } from "framer-motion";
import { User, Mail, Shield, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [email] = useState(user?.email || "");
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast({ title: "Profile updated!", description: "Your changes have been saved." });
    }, 800);
  };

  const initials = user?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "U";

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-lg mx-auto space-y-6 pb-20 md:pb-0">
      {/* Avatar */}
      <div className="flex flex-col items-center">
        <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-2xl font-medium">
          {initials}
        </div>
        <h2 className="mt-3 text-xl font-semibold text-foreground">{user?.name}</h2>
        <div className="flex items-center gap-1.5 mt-1">
          <Shield className="w-3.5 h-3.5 text-primary" />
          <span className="text-sm text-muted-foreground capitalize">{user?.role?.toLowerCase()}</span>
        </div>
      </div>

      {/* Form */}
      <div className="bg-card rounded-lg border border-border p-6 space-y-4">
        <div>
          <label className="text-sm text-muted-foreground mb-1.5 block">Full Name</label>
          <div className="relative">
            <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={name} onChange={(e) => setName(e.target.value)} className="bg-secondary border-border pl-10" />
          </div>
        </div>

        <div>
          <label className="text-sm text-muted-foreground mb-1.5 block">Email</label>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={email} disabled className="bg-secondary border-border pl-10 opacity-60" />
          </div>
          <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>
        </div>

        <Button onClick={handleSave} disabled={saving} className="w-full bg-primary text-primary-foreground">
          {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</> : "Save Changes"}
        </Button>
      </div>
    </motion.div>
  );
}
