import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import {
  BarChart3,
  Database,
  Clock,
  AlertCircle,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Admin() {
  const { user } = useAuth();
  const getStats = trpc.admin.getStats.useQuery();
  const getFiles = trpc.admin.getFiles.useQuery({ page: 1 });
  const triggerSync = trpc.admin.triggerSync.useMutation();

  // Redirect if not admin
  useEffect(() => {
    if (user && user.role !== "admin") {
      window.location.href = "/chat";
    }
  }, [user]);

  if (user?.role !== "admin") {
    return null;
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Admin Panel</h1>
          <p className="text-muted-foreground">
            Manage your knowledge base and monitor sync operations
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Total Files
                </p>
                <p className="text-3xl font-bold">
                  {getStats.data?.totalFiles || 0}
                </p>
              </div>
              <Database className="w-8 h-8 text-primary opacity-50" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Indexed Files
                </p>
                <p className="text-3xl font-bold">
                  {getStats.data?.indexedFiles || 0}
                </p>
              </div>
              <BarChart3 className="w-8 h-8 text-secondary opacity-50" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Total Chunks
                </p>
                <p className="text-3xl font-bold">
                  {getStats.data?.totalChunks || 0}
                </p>
              </div>
              <Database className="w-8 h-8 text-accent opacity-50" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Failed Files
                </p>
                <p className="text-3xl font-bold text-destructive">
                  {getStats.data?.failedFiles || 0}
                </p>
              </div>
              <AlertCircle className="w-8 h-8 text-destructive opacity-50" />
            </div>
          </Card>
        </div>

        {/* Sync Section */}
        <Card className="p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold mb-1">Sync Operations</h2>
              <p className="text-sm text-muted-foreground">
                Last sync:{" "}
                {getStats.data?.lastSyncAt
                  ? formatDistanceToNow(new Date(getStats.data.lastSyncAt), {
                      addSuffix: true,
                    })
                  : "Never"}
              </p>
            </div>
            <Button
              onClick={() => triggerSync.mutate()}
              disabled={triggerSync.isPending}
              className="bg-primary"
            >
              <RefreshCw
                className={`w-4 h-4 mr-2 ${
                  triggerSync.isPending ? "animate-spin" : ""
                }`}
              />
              {triggerSync.isPending ? "Syncing..." : "Run Sync Now"}
            </Button>
          </div>
        </Card>

        {/* Files Table */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Indexed Files</h2>
          <ScrollArea className="w-full">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold">
                    File Name
                  </th>
                  <th className="text-left py-3 px-4 font-semibold">Type</th>
                  <th className="text-left py-3 px-4 font-semibold">Size</th>
                  <th className="text-left py-3 px-4 font-semibold">Chunks</th>
                  <th className="text-left py-3 px-4 font-semibold">Status</th>
                  <th className="text-left py-3 px-4 font-semibold">
                    Indexed At
                  </th>
                  <th className="text-left py-3 px-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {getFiles.data?.files.map((file) => (
                  <tr key={file.id} className="border-b border-border hover:bg-muted/50">
                    <td className="py-3 px-4 truncate">{file.name}</td>
                    <td className="py-3 px-4">
                      <Badge variant="outline" className="text-xs">
                        {file.mimeType.split("/")[1]?.toUpperCase() || "FILE"}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {(file.sizeBytes / 1024 / 1024).toFixed(2)} MB
                    </td>
                    <td className="py-3 px-4">{file.chunkCount}</td>
                    <td className="py-3 px-4">
                      <Badge
                        className={`text-xs ${
                          file.status === "indexed"
                            ? "bg-secondary"
                            : file.status === "failed"
                            ? "bg-destructive"
                            : "bg-muted"
                        }`}
                      >
                        {(file.status || "unknown").toUpperCase()}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {file.indexedAt
                        ? formatDistanceToNow(new Date(file.indexedAt), {
                            addSuffix: true,
                          })
                        : "—"}
                    </td>
                    <td className="py-3 px-4">
                      <Button variant="ghost" size="sm">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollArea>
        </Card>
      </div>
    </div>
  );
}
