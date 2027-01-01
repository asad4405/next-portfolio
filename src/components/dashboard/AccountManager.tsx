"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, ShieldCheck, UserCog } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { StatusBanner } from "@/components/dashboard/FormControls";

export function AccountManager({
  initialName,
  email,
  role,
}: {
  initialName: string;
  email: string;
  role: string;
}) {
  const router = useRouter();

  // Display name form
  const [name, setName] = useState(initialName);
  const [savingName, setSavingName] = useState(false);
  const [nameStatus, setNameStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Password change form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(true);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function handleUpdateName(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setNameStatus({ type: "error", message: "Name cannot be empty." });
      return;
    }

    setSavingName(true);
    setNameStatus(null);

    try {
      const { error } = await authClient.updateUser({ name: trimmed });
      if (error) {
        throw new Error(error.message || "Failed to update display name.");
      }
      setNameStatus({
        type: "success",
        message: "Account display name updated successfully.",
      });
      router.refresh();
    } catch (err) {
      setNameStatus({
        type: "error",
        message:
          err instanceof Error ? err.message : "Unable to update account name.",
      });
    } finally {
      setSavingName(false);
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setPasswordStatus(null);

    if (!currentPassword) {
      setPasswordStatus({
        type: "error",
        message: "Please enter your current password.",
      });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordStatus({
        type: "error",
        message: "New password must be at least 8 characters long.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus({
        type: "error",
        message: "New password and confirmation do not match.",
      });
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordStatus({
        type: "error",
        message: "New password must be different from your current password.",
      });
      return;
    }

    setSavingPassword(true);

    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions,
      });

      if (error) {
        throw new Error(error.message || "Failed to change password.");
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordStatus({
        type: "success",
        message: revokeOtherSessions
          ? "Password changed and other active sessions signed out."
          : "Password changed successfully.",
      });
    } catch (err) {
      setPasswordStatus({
        type: "error",
        message:
          err instanceof Error ? err.message : "Unable to change password.",
      });
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Account &amp; Security
        </h2>
        <p className="text-muted-foreground text-sm">
          Update your admin profile details and change your dashboard password.
        </p>
      </div>

      {/* Admin Profile Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2">
              <UserCog className="size-4.5 text-sky-500" />
              Admin Profile
            </CardTitle>
            <Badge className="bg-emerald-500/15 text-emerald-600 capitalize dark:text-emerald-400">
              <ShieldCheck className="size-3" />
              {role}
            </Badge>
          </div>
          <CardDescription>
            Your signed-in Better Auth admin account information.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdateName} className="space-y-4">
            {nameStatus && (
              <StatusBanner
                type={nameStatus.type}
                message={nameStatus.message}
                onClose={() => setNameStatus(null)}
              />
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="acc-name">Display Name</Label>
                <Input
                  id="acc-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name..."
                  disabled={savingName}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="acc-email">Email Address</Label>
                <Input
                  id="acc-email"
                  type="email"
                  value={email}
                  disabled
                  readOnly
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={savingName}>
                {savingName ? "Saving..." : "Update Name"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Change Password Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="size-4.5 text-indigo-500" />
            Change Password
          </CardTitle>
          <CardDescription>
            Use a strong password with at least 8 characters.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            {passwordStatus && (
              <StatusBanner
                type={passwordStatus.type}
                message={passwordStatus.message}
                onClose={() => setPasswordStatus(null)}
              />
            )}

            <div className="space-y-1.5">
              <Label htmlFor="acc-current-password">Current Password *</Label>
              <Input
                id="acc-current-password"
                type="password"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password..."
                disabled={savingPassword}
              />
            </div>

            <Separator />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="acc-new-password">New Password *</Label>
                <Input
                  id="acc-new-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password..."
                  disabled={savingPassword}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="acc-confirm-password">
                  Confirm New Password *
                </Label>
                <Input
                  id="acc-confirm-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password..."
                  disabled={savingPassword}
                />
              </div>
            </div>

            <div className="bg-muted/30 flex items-center justify-between gap-4 rounded-xl border p-3.5">
              <div>
                <Label
                  htmlFor="acc-revoke-sessions"
                  className="cursor-pointer font-medium"
                >
                  Sign out other devices
                </Label>
                <p className="text-muted-foreground text-xs">
                  Revoke all other active sessions after changing your password.
                </p>
              </div>
              <Switch
                id="acc-revoke-sessions"
                checked={revokeOtherSessions}
                onCheckedChange={(checked) =>
                  setRevokeOtherSessions(Boolean(checked))
                }
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={savingPassword}>
                {savingPassword ? "Updating..." : "Change Password"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
