import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import {
  BarChart3,
  FileText,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Clock,
  LogOut,
  Download,
  ArrowLeft,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useLocation } from "wouter";

export default function Admin() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState<"overview" | "files" | "sync">(
    "overview"
  );

  const stats = trpc.admin.getStats.useQuery();
  const files = trpc.admin.getFiles.useQuery({ page: 1 });
  const syncHistory = trpc.admin.getSyncHistory.useQuery();
  const triggerSync = trpc.admin.triggerSync.useMutation();

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Access Denied
          </h1>
          <p className="text-gray-600 mb-6">
            You do not have permission to access the admin panel.
          </p>
          <Button
            onClick={() => navigate("/chat")}
            className="bg-blue-600 text-white hover:bg-blue-700"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Chat
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-8 py-6 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/chat")}
                className="text-gray-600 hover:bg-gray-100"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
            </div>
            <p className="text-gray-600 ml-11">
              Manage documents, monitor sync status, and view analytics
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="font-semibold text-gray-900">{user.name}</p>
              <p className="text-sm text-gray-600">{user.email}</p>
            </div>
            <Button
              variant="ghost"
              onClick={() => logout()}
              className="text-gray-700 hover:bg-gray-100"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-t border-gray-200">
          <div className="max-w-7xl mx-auto px-8 flex gap-8">
            {[
              { id: "overview", label: "Overview", icon: BarChart3 },
              { id: "files", label: "Files", icon: FileText },
              { id: "sync", label: "Sync History", icon: RefreshCw },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-4 py-4 font-semibold border-b-2 transition-all flex items-center gap-2 ${
                    activeTab === tab.id
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-8 py-8">
        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                {
                  label: "Total Files",
                  value: stats.data?.totalFiles || 0,
                  icon: FileText,
                  color: "blue",
                },
                {
                  label: "Indexed Files",
                  value: stats.data?.indexedFiles || 0,
                  icon: CheckCircle2,
                  color: "green",
                },
                {
                  label: "Total Chunks",
                  value: stats.data?.totalChunks || 0,
                  icon: BarChart3,
                  color: "purple",
                },
                {
                  label: "Failed Files",
                  value: stats.data?.failedFiles || 0,
                  icon: AlertCircle,
                  color: "red",
                },
              ].map((stat, i) => {
                const Icon = stat.icon;
                const colorClasses = {
                  blue: "bg-blue-50 text-blue-600",
                  green: "bg-green-50 text-green-600",
                  purple: "bg-purple-50 text-purple-600",
                  red: "bg-red-50 text-red-600",
                };

                return (
                  <div
                    key={i}
                    className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow"
                  >
                    <div
                      className={`w-12 h-12 rounded-lg ${
                        colorClasses[stat.color as keyof typeof colorClasses]
                      } flex items-center justify-center mb-4`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {stat.value}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Sync Button */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Document Synchronization
              </h2>
              <p className="text-gray-600 mb-6">
                Manually trigger a sync to update the knowledge base with
                latest documents from OneDrive.
              </p>
              <Button
                onClick={() => triggerSync.mutate()}
                disabled={triggerSync.isPending}
                className="bg-blue-600 text-white hover:bg-blue-700 rounded-lg px-6"
              >
                {triggerSync.isPending ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Syncing...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Trigger Sync Now
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Files Tab */}
        {activeTab === "files" && (
          <div>
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50">
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                        File Name
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                        Chunks
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                        Last Updated
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {files.data?.files.map((file) => (
                      <tr
                        key={file.id}
                        className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <FileText className="w-4 h-4 text-gray-400" />
                            <span className="font-medium text-gray-900">
                              {file.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${
                              file.status === "indexed"
                                ? "bg-green-100 text-green-800"
                                : file.status === "failed"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {file.status === "indexed" && (
                              <CheckCircle2 className="w-4 h-4" />
                            )}
                            {file.status === "failed" && (
                              <AlertCircle className="w-4 h-4" />
                            )}
                            {file.status === "indexing" && (
                              <RefreshCw className="w-4 h-4 animate-spin" />
                            )}
                            {file.status?.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-600">
                          {file.chunkCount || 0}
                        </td>
                        <td className="px-6 py-4 text-gray-600">
                          {formatDistanceToNow(new Date(file.indexedAt || new Date()), {
                            addSuffix: true,
                          })}
                        </td>
                        <td className="px-6 py-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-blue-600 hover:bg-blue-50"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {files.data && files.data.files.length === 0 && (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No files indexed yet</p>
              </div>
            )}
          </div>
        )}

        {/* Sync History Tab */}
        {activeTab === "sync" && (
          <div className="space-y-4">
            {syncHistory.data?.map((sync) => (
              <div
                key={sync.id}
                className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Sync Run {sync.id.slice(0, 8)}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {formatDistanceToNow(new Date(sync.startedAt), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${
                      sync.status === "completed"
                        ? "bg-green-100 text-green-800"
                        : sync.status === "failed"
                          ? "bg-red-100 text-red-800"
                          : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {sync.status === "completed" && (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    {sync.status === "failed" && (
                      <AlertCircle className="w-4 h-4" />
                    )}
                    {sync.status === "running" && (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    )}
                    {sync.status?.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Files Found</p>
                    <p className="font-semibold text-gray-900">
                      {sync.filesFound || 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Files Indexed</p>
                    <p className="font-semibold text-gray-900">
                      {sync.filesIndexed || 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Files Skipped</p>
                    <p className="font-semibold text-gray-900">
                      {sync.filesSkipped || 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Files Failed</p>
                    <p className="font-semibold text-gray-900">
                      {sync.filesFailed || 0}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {syncHistory.data && syncHistory.data.length === 0 && (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <RefreshCw className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No sync history yet</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
