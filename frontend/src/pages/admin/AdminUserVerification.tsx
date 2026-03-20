import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle
} from "@/components/ui/dialog";
import {
  Shield, CheckCircle, XCircle, Clock, Search, Eye, Users,
  FileText, AlertTriangle, RefreshCw
} from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { adminService, type AdminUserItem, type AdminVerificationStatus } from "@/services/adminService";

function VerificationBadge({ status }: { status: AdminVerificationStatus }) {
  if (status === "verified") {
    return (
      <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 gap-1">
        <CheckCircle className="h-3 w-3" />Verified
      </Badge>
    );
  }

  if (status === "rejected") {
    return (
      <Badge className="bg-red-100 text-red-700 border-red-200 gap-1">
        <XCircle className="h-3 w-3" />Rejected
      </Badge>
    );
  }

  if (status === "needs_update") {
    return (
      <Badge className="bg-blue-100 text-blue-700 border-blue-200 gap-1">
        <RefreshCw className="h-3 w-3" />Needs Update
      </Badge>
    );
  }

  return (
    <Badge className="bg-amber-100 text-amber-700 border-amber-200 gap-1">
      <Clock className="h-3 w-3" />Pending
    </Badge>
  );
}

const AdminUserVerification = () => {
  const { toast } = useToast();

  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<AdminVerificationStatus | "all">("all");
  const [selectedUser, setSelectedUser] = useState<AdminUserItem | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadUsers = async () => {
      setLoading(true);
      try {
        const data = await adminService.getUsers();
        if (!cancelled) {
          setUsers(data);
        }
      } catch (err) {
        if (!cancelled) {
          toast({
            title: "Failed to load users",
            description: err instanceof Error ? err.message : "Server error",
            variant: "destructive",
          });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadUsers();

    return () => {
      cancelled = true;
    };
  }, [refreshKey, toast]);

  const filtered = useMemo(
    () =>
      users.filter((u) => {
        const matchSearch =
          !search ||
          u.name.toLowerCase().includes(search.toLowerCase()) ||
          u.email.toLowerCase().includes(search.toLowerCase());

        const matchFilter = filter === "all" || u.verificationStatus === filter;
        return matchSearch && matchFilter;
      }),
    [users, search, filter]
  );

  const counts = useMemo(
    () => ({
      total: users.length,
      pending: users.filter((u) => u.verificationStatus === "pending").length,
      verified: users.filter((u) => u.verificationStatus === "verified").length,
      rejected: users.filter((u) => u.verificationStatus === "rejected").length,
    }),
    [users]
  );

  const handleVerify = async (
    userId: string,
    status: AdminVerificationStatus
  ) => {
    setActionLoading(userId);

    try {
      await adminService.updateVerification(userId, status);

      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId ? { ...u, verificationStatus: status } : u
        )
      );

      if (selectedUser?.id === userId) {
        setSelectedUser((prev) =>
          prev ? { ...prev, verificationStatus: status } : null
        );
      }

      toast({
        title: status === "verified" ? "User Verified ✓" : "Status Updated",
        description:
          status === "verified"
            ? "The donor has been granted verified status."
            : status === "rejected"
            ? "The donor has been rejected."
            : "Verification status updated successfully.",
      });
    } catch (err) {
      toast({
        title: "Update failed",
        description: err instanceof Error ? err.message : "Server error",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-foreground mb-1">
            User Verification
          </h1>
          <p className="text-muted-foreground">
            Review donor accounts and approve or reject verification
          </p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Users", value: counts.total, icon: Users, color: "text-foreground", bg: "bg-muted/60" },
            { label: "Pending Review", value: counts.pending, icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
            { label: "Verified", value: counts.verified, icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50" },
            { label: "Rejected", value: counts.rejected, icon: XCircle, color: "text-red-600", bg: "bg-red-50" },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <motion.div key={label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <Card className={`${bg} border-0`}>
                <CardContent className="p-5 flex items-center gap-3">
                  <Icon className={`h-8 w-8 ${color}`} />
                  <div>
                    <p className={`text-2xl font-black ${color}`}>{value}</p>
                    <p className="text-xs text-muted-foreground">{label}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <Card className="mb-6">
          <CardContent className="p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Search by name or email…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex gap-2 flex-wrap">
              {(["all", "pending", "verified", "rejected"] as const).map((f) => (
                <Button
                  key={f}
                  size="sm"
                  variant={filter === f ? "default" : "outline"}
                  onClick={() => setFilter(f)}
                  className="capitalize"
                >
                  {f === "all" ? "All Users" : f}
                  {f !== "all" && (
                    <span className="ml-1.5 bg-white/20 rounded-full px-1.5 text-xs">
                      {counts[f as keyof typeof counts]}
                    </span>
                  )}
                </Button>
              ))}

              <Button
                size="sm"
                variant="ghost"
                onClick={() => setRefreshKey((k) => k + 1)}
                className="gap-1.5"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Registered Users
            </CardTitle>
            <CardDescription>
              {loading ? "Loading users..." : `${filtered.length} user${filtered.length !== 1 ? "s" : ""} shown`}
            </CardDescription>
          </CardHeader>

          <CardContent>
            {loading ? (
              <div className="text-center py-12 text-muted-foreground">Loading...</div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-muted-foreground">No users found matching your filters</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Blood Group</TableHead>
                      <TableHead>Document</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {filtered.map((u) => (
                      <TableRow key={u.id} className="hover:bg-muted/30 transition-colors">
                        <TableCell className="font-semibold">{u.name}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">{u.email}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize text-xs">
                            {u.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {u.bloodGroup ? (
                            <span className="font-mono font-bold text-primary">{u.bloodGroup}</span>
                          ) : (
                            <span className="text-muted-foreground/50 text-xs italic">Not set</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {u.identityProofName ? (
                            <span className="text-xs text-foreground flex items-center gap-1">
                              <FileText className="h-3.5 w-3.5 text-primary shrink-0" />
                              <span className="truncate max-w-[120px]">{u.identityProofName}</span>
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground/50 italic">None uploaded</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <VerificationBadge status={u.verificationStatus} />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="gap-1 h-7 text-xs"
                              onClick={() => setSelectedUser(u)}
                            >
                              <Eye className="h-3 w-3" />
                              View
                            </Button>

                            {u.role === "donor" && u.verificationStatus !== "verified" && (
                              <Button
                                size="sm"
                                className="gap-1 h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                                onClick={() => handleVerify(u.id, "verified")}
                                disabled={actionLoading === u.id}
                              >
                                <CheckCircle className="h-3 w-3" />
                                Verify
                              </Button>
                            )}

                            {u.role === "donor" && u.verificationStatus === "verified" && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="gap-1 h-7 text-xs border-red-200 text-red-600 hover:bg-red-50"
                                onClick={() => handleVerify(u.id, "rejected")}
                                disabled={actionLoading === u.id}
                              >
                                <XCircle className="h-3 w-3" />
                                Revoke
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={!!selectedUser} onOpenChange={(open) => !open && setSelectedUser(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                User Details
              </DialogTitle>
              <DialogDescription>
                Review account details and take verification action
              </DialogDescription>
            </DialogHeader>

            {selectedUser && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Name", value: selectedUser.name },
                    { label: "Email", value: selectedUser.email },
                    { label: "Role", value: selectedUser.role },
                    { label: "Blood Group", value: selectedUser.bloodGroup ?? "Not set" },
                    { label: "Phone", value: selectedUser.phone ?? "Not provided" },
                    { label: "City", value: selectedUser.city ?? "Not provided" },
                  ].map(({ label, value }) => (
                    <div key={label} className="p-3 rounded-lg bg-muted/30">
                      <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
                      <p className="text-sm font-semibold text-foreground capitalize">{value}</p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <span className="text-sm font-medium">Verification Status</span>
                  <VerificationBadge status={selectedUser.verificationStatus} />
                </div>

                {selectedUser.identityProofName ? (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-foreground">Uploaded Document</p>
                    <div className="flex items-center gap-3 p-3 rounded-lg border border-primary/20 bg-primary/5">
                      <FileText className="h-4 w-4 text-primary" />
                      <span className="text-sm truncate">{selectedUser.identityProofName}</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-700">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <p className="text-sm">No identity document uploaded yet</p>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  {selectedUser.role === "donor" &&
                    selectedUser.verificationStatus !== "verified" && (
                      <Button
                        className="flex-1 gap-2 bg-emerald-600 hover:bg-emerald-700"
                        onClick={() => handleVerify(selectedUser.id, "verified")}
                        disabled={actionLoading === selectedUser.id}
                      >
                        <CheckCircle className="h-4 w-4" />
                        Verify User
                      </Button>
                    )}

                  {selectedUser.role === "donor" &&
                    selectedUser.verificationStatus !== "rejected" && (
                      <Button
                        variant="outline"
                        className="flex-1 gap-2 border-red-200 text-red-600 hover:bg-red-50"
                        onClick={() => handleVerify(selectedUser.id, "rejected")}
                        disabled={actionLoading === selectedUser.id}
                      >
                        <XCircle className="h-4 w-4" />
                        Reject
                      </Button>
                    )}

                  {selectedUser.role === "donor" &&
                    selectedUser.verificationStatus === "rejected" && (
                      <Button
                        className="flex-1 gap-2"
                        onClick={() => handleVerify(selectedUser.id, "pending")}
                        disabled={actionLoading === selectedUser.id}
                      >
                        <RefreshCw className="h-4 w-4" />
                        Reset to Pending
                      </Button>
                    )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default AdminUserVerification;