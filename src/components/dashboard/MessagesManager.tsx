"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCheck, Mail, MailOpen, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBanner } from "@/components/dashboard/FormControls";

interface MessageRecord {
  _id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  read: boolean;
  createdAt?: string;
}

export function MessagesManager() {
  const [records, setRecords] = useState<MessageRecord[]>([]);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const url = unreadOnly ? "/api/contact?unread=true" : "/api/contact";
      const res = await fetch(url, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load messages");
      }
      setRecords(json.data);
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to load messages",
      });
    } finally {
      setLoading(false);
    }
  }, [unreadOnly]);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const url = unreadOnly ? "/api/contact?unread=true" : "/api/contact";
        const res = await fetch(url, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to load messages");
        }
        if (active) setRecords(json.data);
      } catch (err) {
        if (active) {
          setStatus({
            type: "error",
            message:
              err instanceof Error ? err.message : "Failed to load messages",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, [unreadOnly]);

  async function toggleRead(record: MessageRecord) {
    setStatus(null);
    try {
      const res = await fetch(`/api/contact/${record._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read: !record.read }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Update failed");
      }
      await loadMessages();
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Update failed",
      });
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this message permanently?")) return;
    setStatus(null);
    try {
      const res = await fetch(`/api/contact/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Delete failed");
      }
      setRecords((prev) => prev.filter((item) => item._id !== id));
      setStatus({ type: "success", message: "Message deleted." });
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Delete failed",
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Messages Inbox</h2>
          <p className="text-muted-foreground text-sm">
            Messages submitted via your portfolio contact API.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={!unreadOnly ? "default" : "outline"}
            onClick={() => setUnreadOnly(false)}
            className="h-9 rounded-xl px-4"
          >
            All
          </Button>
          <Button
            variant={unreadOnly ? "default" : "outline"}
            onClick={() => setUnreadOnly(true)}
            className="h-9 rounded-xl px-4"
          >
            Unread Only
          </Button>
        </div>
      </div>

      {status && (
        <StatusBanner
          type={status.type}
          message={status.message}
          onClose={() => setStatus(null)}
        />
      )}

      {loading ? (
        <p className="text-muted-foreground text-sm">Loading messages...</p>
      ) : records.length === 0 ? (
        <Card className="rounded-2xl border border-dashed p-10 text-center ring-0">
          <p className="text-muted-foreground text-sm">
            {unreadOnly ? "No unread messages." : "No messages yet."}
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {records.map((record) => (
            <Card
              key={record._id}
              className={`rounded-2xl border p-5 ring-0 ${
                !record.read ? "border-sky-500/40 bg-sky-500/[0.03]" : ""
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{record.name}</span>
                    {!record.read ? (
                      <Badge className="bg-sky-500/15 text-sky-600 dark:text-sky-400">
                        New
                      </Badge>
                    ) : (
                      <Badge variant="outline">Read</Badge>
                    )}
                  </div>
                  <div className="text-muted-foreground flex flex-wrap items-center gap-3 text-xs">
                    <a
                      href={`mailto:${record.email}`}
                      className="flex items-center gap-1 hover:text-sky-500"
                    >
                      <Mail className="size-3.5" />
                      {record.email}
                    </a>
                    {record.createdAt && (
                      <span>
                        {new Date(record.createdAt).toLocaleString()}
                      </span>
                    )}
                  </div>
                  {record.subject && (
                    <p className="text-sm font-semibold">{record.subject}</p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleRead(record)}
                    className="h-8 rounded-lg"
                  >
                    {record.read ? (
                      <>
                        <MailOpen className="size-3.5" />
                        Mark Unread
                      </>
                    ) : (
                      <>
                        <CheckCheck className="size-3.5" />
                        Mark Read
                      </>
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(record._id)}
                    aria-label="Delete message"
                    className="hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
              <p className="text-foreground/90 mt-3 whitespace-pre-wrap text-sm leading-relaxed">
                {record.message}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
