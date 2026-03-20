import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import {
  Tent, MapPin, Clock, Calendar, Users, CheckCircle,
  Search, Building2, Droplets
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { donationCamps, DonationCamp, BloodType } from "@/services/mockData";
import { EligibilityInfo, BookedCampInfo, fmtDateShort } from "@/hooks/useDonorState";
import { useToast } from "@/hooks/use-toast";

// ── Helpers ───────────────────────────────────────────────────────────────────

function slotsLeft(camp: DonationCamp): number {
  return camp.totalSlots - camp.bookedSlots;
}

function slotColor(camp: DonationCamp): string {
  const pct = slotsLeft(camp) / camp.totalSlots;
  if (pct > 0.5) return "bg-emerald-500";
  if (pct > 0.2) return "bg-amber-400";
  return "bg-red-500";
}

function campDateLabel(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric", year: "numeric"
  });
}

function acceptsBloodGroup(camp: DonationCamp, group: BloodType | null): boolean {
  if (!group) return true;
  if (camp.acceptedBloodGroups === "all") return true;
  return (camp.acceptedBloodGroups as BloodType[]).includes(group);
}

// ── Registration modal ────────────────────────────────────────────────────────

function RegisterModal({
  camp, open, onClose, onConfirm, eligibility,
}: {
  camp: DonationCamp | null;
  open: boolean;
  onClose: () => void;
  onConfirm: (camp: DonationCamp) => void;
  eligibility: EligibilityInfo;
}) {
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);

  const handleConfirm = async () => {
    if (!camp) return;
    setConfirming(true);
    await new Promise(r => setTimeout(r, 700));
    setConfirming(false);
    setDone(true);
    setTimeout(() => { onConfirm(camp); onClose(); setDone(false); }, 1400);
  };

  if (!camp) return null;
  const left = slotsLeft(camp);

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) { onClose(); setDone(false); } }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Tent className="h-5 w-5 text-primary" />Book a Slot
          </DialogTitle>
          <DialogDescription>Confirm your registration for this donation camp.</DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {!done ? (
            <motion.div key="form" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
              {/* Camp summary */}
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/15 space-y-2">
                <p className="font-bold text-foreground">{camp.name}</p>
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{campDateLabel(camp.date)}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{camp.time}</span>
                  <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{camp.area} · {camp.distance}</span>
                  <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" />{camp.organizer}</span>
                </div>
              </div>

              {/* Slots remaining */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Slots available</span>
                <span className={`text-sm font-bold ${left <= 10 ? "text-red-600" : "text-emerald-600"}`}>
                  {left} / {camp.totalSlots}
                </span>
              </div>

              {/* Eligibility warning */}
              {!eligibility.isEligible && (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-xs flex items-start gap-2">
                  <Clock className="h-4 w-4 shrink-0 mt-0.5" />
                  You are not eligible to donate yet. You can register but will not be able to donate until{" "}
                  {eligibility.nextEligibleDate ? fmtDateShort(eligibility.nextEligibleDate) : "your cooldown passes"}.
                </div>
              )}

              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
                <Button className="flex-1 gap-2" disabled={confirming || left === 0} onClick={handleConfirm}>
                  {confirming ? (
                    <><span className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />Booking…</>
                  ) : left === 0 ? "Full" : (
                    <><CheckCircle className="h-4 w-4" />Confirm Slot</>
                  )}
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-6 text-center space-y-3">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="h-8 w-8 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-foreground">Slot Booked!</h3>
                <p className="text-sm text-muted-foreground">{campDateLabel(camp.date)} · {camp.area}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

interface NearbyCampsProps {
  eligibility: EligibilityInfo;
  userBloodGroup: BloodType | null;
  bookedCampId: string | null;
  onBook: (info: BookedCampInfo) => void;
  onCancelCamp: (campId: string) => void;
}

export default function NearbyCamps({
  eligibility, userBloodGroup, bookedCampId, onBook, onCancelCamp,
}: NearbyCampsProps) {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<DonationCamp | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const filtered = donationCamps.filter(c => {
    if (search && !c.name.toLowerCase().includes(search.toLowerCase()) &&
        !c.area.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleConfirm = (camp: DonationCamp) => {
    onBook({ campId: camp.id, campName: camp.name, date: camp.date, location: camp.area });
    toast({
      title: "Camp Slot Booked ✓",
      description: `${camp.name} on ${campDateLabel(camp.date)}.`,
    });
  };

  return (
    <>
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Tent className="h-5 w-5 text-primary" />Nearby Donation Camps
              </CardTitle>
              <CardDescription>Upcoming camps in your area — book a slot in advance</CardDescription>
            </div>
            {/* Search */}
            <div className="relative w-full sm:w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                className="pl-8 h-8 text-xs"
                placeholder="Search camp or area…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid sm:grid-cols-2 gap-4">
            <AnimatePresence>
              {filtered.map((camp, i) => {
                const isBooked  = camp.id === bookedCampId;
                const left      = slotsLeft(camp);
                const isFull    = left === 0;
                const pct       = Math.round((camp.bookedSlots / camp.totalSlots) * 100);
                const compatible = acceptsBloodGroup(camp, userBloodGroup);

                return (
                  <motion.div
                    key={camp.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <div className={`rounded-xl border p-4 space-y-3 transition-all hover:shadow-md ${isBooked ? "border-primary/40 bg-primary/5" : "bg-card"}`}>
                      {/* Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-foreground truncate">{camp.name}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                            <Building2 className="h-3 w-3" />{camp.organizer}
                          </p>
                        </div>
                        {isBooked && (
                          <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px] shrink-0 gap-1">
                            <CheckCircle className="h-3 w-3" />Booked
                          </Badge>
                        )}
                      </div>

                      {/* Meta */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5 shrink-0" />
                          {campDateLabel(camp.date)} · {camp.time}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          {camp.area} · {camp.distance}
                        </div>
                        {camp.acceptedBloodGroups !== "all" && (
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Droplets className="h-3.5 w-3.5 shrink-0" />
                            {(camp.acceptedBloodGroups as BloodType[]).join(", ")}
                          </div>
                        )}
                      </div>

                      {/* Slot progress */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <Users className="h-3 w-3" />{left} slots left
                          </span>
                          <span className="text-[10px] text-muted-foreground">{pct}% filled</span>
                        </div>
                        <Progress value={pct} className="h-1.5" />
                      </div>

                      {/* Actions */}
                      {isBooked ? (
                        <div className="flex gap-2">
                          <div className="flex-1 text-xs text-primary font-medium flex items-center gap-1">
                            <CheckCircle className="h-3.5 w-3.5" />
                            {fmtDateShort(new Date(camp.date))}
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-xs h-7 text-muted-foreground hover:text-destructive"
                            onClick={() => {
                              onCancelCamp(camp.id);
                              toast({ title: "Camp booking cancelled", description: "You can register for another camp anytime." });
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant={compatible && !isFull ? "outline" : "ghost"}
                          className="w-full h-8 text-xs gap-1.5"
                          disabled={isFull || !compatible || !!bookedCampId}
                          onClick={() => { setSelected(camp); setModalOpen(true); }}
                        >
                          {isFull ? "Fully Booked" :
                           !compatible ? `Needs ${(camp.acceptedBloodGroups as BloodType[]).join("/")}` :
                           bookedCampId ? "Already booked a camp" :
                           "Register / Book Slot"}
                        </Button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {filtered.length === 0 && (
            <div className="py-10 text-center text-muted-foreground text-sm">
              No camps found matching "{search}"
            </div>
          )}
        </CardContent>
      </Card>

      <RegisterModal
        camp={selected}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirm}
        eligibility={eligibility}
      />
    </>
  );
}
