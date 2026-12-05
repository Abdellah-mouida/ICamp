"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  GripVertical,
  Loader2,
  Lock,
  Pencil,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition, type ReactElement } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import {
  logoutTeamAdminAction,
  refreshTeamCacheAction,
} from "@/app/[locale]/team/manage/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Link, useRouter } from "@/i18n/navigation";
import type { TeamMemberItem } from "@/lib/team";

function isAllowedDomain(value: string, allowedHosts: string[]): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    return allowedHosts.some(
      (allowed) => host === allowed || host.endsWith(`.${allowed}`),
    );
  } catch {
    return false;
  }
}

const memberFormSchema = z.object({
  fullName: z.string().trim().min(2).max(60),
  role: z.string().trim().min(2).max(60),
  bio: z.string().trim().min(1).max(280),
  linkedin: z
    .string()
    .trim()
    .max(300)
    .refine((val) => isAllowedDomain(val, ["linkedin.com"]), {
      message: "linkedin",
    }),
  github: z
    .string()
    .trim()
    .max(300)
    .refine((val) => isAllowedDomain(val, ["github.com"]), {
      message: "github",
    }),
});

type MemberFormValues = z.infer<typeof memberFormSchema>;

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

interface SortableMemberRowProps {
  member: TeamMemberItem;
  onEdit: (member: TeamMemberItem) => void;
  onDelete: (member: TeamMemberItem) => void;
}

function SortableMemberRow({
  member,
  onEdit,
  onDelete,
}: SortableMemberRowProps): ReactElement {
  const t = useTranslations("teamManage");
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: member.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={isDragging ? "z-20 opacity-85" : undefined}
    >
      <Card className="rounded-xl border-border bg-card shadow-sm transition-shadow hover:shadow-md">
        <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-start gap-3 sm:items-center">
            <button
              type="button"
              aria-label={t("dragHandle", { name: member.fullName })}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-grab items-center justify-center rounded-lg border border-border bg-surface text-muted hover:text-text active:cursor-grabbing"
              {...attributes}
              {...listeners}
            >
              <GripVertical className="size-4" strokeWidth={1.75} />
            </button>

            <span className="brand-gradient flex size-12 shrink-0 items-center justify-center rounded-full font-heading text-sm font-bold text-white">
              {getInitials(member.fullName)}
            </span>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate font-heading text-base font-bold text-text">
                  {member.fullName}
                </h3>
                <Badge
                  variant="outline"
                  className="border-border bg-surface text-xs text-muted"
                >
                  {member.role}
                </Badge>
              </div>
              <p className="line-clamp-2 text-sm text-muted">{member.bio}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onEdit(member)}
              className="min-h-[44px] gap-1.5"
            >
              <Pencil className="size-4" strokeWidth={1.75} />
              <span>{t("actions.edit")}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onDelete(member)}
              className="min-h-[44px] gap-1.5 border-dangerous/30 text-dangerous hover:bg-dangerous-soft hover:text-dangerous"
            >
              <Trash2 className="size-4" strokeWidth={1.75} />
              <span>{t("actions.delete")}</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface TeamManagerProps {
  initialMembers: TeamMemberItem[];
}

export function TeamManager({ initialMembers }: TeamManagerProps): ReactElement {
  const t = useTranslations("teamManage");
  const router = useRouter();
  const [members, setMembers] = useState<TeamMemberItem[]>(initialMembers);
  const [formOpen, setFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMemberItem | null>(
    null,
  );
  const [deletingMember, setDeletingMember] = useState<TeamMemberItem | null>(
    null,
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLocking, startLockTransition] = useTransition();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<MemberFormValues>({
    resolver: zodResolver(memberFormSchema),
    defaultValues: {
      fullName: "",
      role: "",
      bio: "",
      linkedin: "",
      github: "",
    },
  });

  const bioValue = watch("bio") ?? "";

  function openCreateDialog(): void {
    setEditingMember(null);
    reset({
      fullName: "",
      role: "",
      bio: "",
      linkedin: "",
      github: "",
    });
    setFormOpen(true);
  }

  function openEditDialog(member: TeamMemberItem): void {
    setEditingMember(member);
    reset({
      fullName: member.fullName,
      role: member.role,
      bio: member.bio,
      linkedin: member.linkedin ?? "",
      github: member.github ?? "",
    });
    setFormOpen(true);
  }

  async function onSubmit(values: MemberFormValues): Promise<void> {
    setIsSaving(true);
    try {
      const payload = {
        fullName: values.fullName.trim(),
        role: values.role.trim(),
        bio: values.bio.trim(),
        linkedin: values.linkedin.trim() || null,
        github: values.github.trim() || null,
      };

      const url = editingMember
        ? `/api/team/${editingMember.id}`
        : "/api/team";
      const method = editingMember ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        if (response.status === 401) {
          router.refresh();
        }
        toast.error(t("toasts.error"));
        return;
      }

      const data = (await response.json()) as { member: TeamMemberItem };
      if (editingMember) {
        setMembers((prev) =>
          prev.map((m) => (m.id === data.member.id ? data.member : m)),
        );
        toast.success(t("toasts.updated"));
      } else {
        setMembers((prev) => [...prev, data.member]);
        toast.success(t("toasts.created"));
      }

      setFormOpen(false);
      setEditingMember(null);
      await refreshTeamCacheAction();
      router.refresh();
    } catch {
      toast.error(t("toasts.error"));
    } finally {
      setIsSaving(false);
    }
  }

  async function confirmDelete(): Promise<void> {
    if (!deletingMember) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/team/${deletingMember.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        if (response.status === 401) {
          router.refresh();
        }
        toast.error(t("toasts.error"));
        return;
      }

      setMembers((prev) => prev.filter((m) => m.id !== deletingMember.id));
      toast.success(t("toasts.deleted"));
      setDeletingMember(null);
      await refreshTeamCacheAction();
      router.refresh();
    } catch {
      toast.error(t("toasts.error"));
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleDragEnd(event: DragEndEvent): Promise<void> {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = members.findIndex((m) => m.id === active.id);
    const newIndex = members.findIndex((m) => m.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const previous = members;
    const reordered = arrayMove(members, oldIndex, newIndex).map((m, idx) => ({
      ...m,
      order: idx,
    }));
    setMembers(reordered);

    try {
      const response = await fetch("/api/team", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderedIds: reordered.map((m) => m.id),
        }),
      });
      if (!response.ok) {
        setMembers(previous);
        toast.error(t("toasts.error"));
        return;
      }
      toast.success(t("toasts.reordered"));
      await refreshTeamCacheAction();
      router.refresh();
    } catch {
      setMembers(previous);
      toast.error(t("toasts.error"));
    }
  }

  function handleLock(): void {
    startLockTransition(async () => {
      await logoutTeamAdminAction();
      router.refresh();
    });
  }

  return (
    <main className="min-h-screen bg-bg px-4 py-10 text-text sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm text-muted transition-colors hover:text-text"
          >
            <ArrowLeft className="size-4 rtl:rotate-180" strokeWidth={1.75} />
            {t("backHome")}
          </Link>

          <Button
            type="button"
            variant="outline"
            onClick={handleLock}
            disabled={isLocking}
            className="min-h-[44px] gap-2"
          >
            <Lock className="size-4" strokeWidth={1.75} />
            <span>{t("signOut")}</span>
          </Button>
        </div>

        <header className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <Badge
              variant="outline"
              className="border-border bg-surface text-xs font-semibold text-muted"
            >
              {t("eyebrow")}
            </Badge>
            <h1 className="font-heading text-3xl font-bold tracking-tight">
              {t("title")}
            </h1>
            <p className="text-sm text-muted sm:text-base">{t("subtitle")}</p>
          </div>

          <Button
            type="button"
            onClick={openCreateDialog}
            className="brand-gradient min-h-[44px] shrink-0 gap-2 text-white"
          >
            <Plus className="size-4" strokeWidth={1.75} />
            <span>{t("addMember")}</span>
          </Button>
        </header>

        {members.length === 0 ? (
          <Card className="rounded-xl border-dashed border-border bg-card/60">
            <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-info-soft text-info">
                <Users className="size-6" strokeWidth={1.75} />
              </span>
              <h2 className="font-heading text-xl font-semibold text-text">
                {t("emptyTitle")}
              </h2>
              <p className="max-w-md text-sm text-muted">{t("emptyDesc")}</p>
              <Button
                type="button"
                onClick={openCreateDialog}
                className="brand-gradient mt-2 min-h-[44px] gap-2 text-white"
              >
                <Plus className="size-4" strokeWidth={1.75} />
                <span>{t("addMember")}</span>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-muted">{t("reorderHint")}</p>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={members.map((m) => m.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-3">
                  {members.map((member) => (
                    <SortableMemberRow
                      key={member.id}
                      member={member}
                      onEdit={openEditDialog}
                      onDelete={setDeletingMember}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </div>
        )}
      </div>

      {/* Add / Edit Member Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="border-border bg-card text-text sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold">
              {editingMember ? t("editMember") : t("addMember")}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="member-fullName">{t("form.fullName")}</Label>
              <Input
                id="member-fullName"
                placeholder={t("form.fullNamePlaceholder")}
                className="min-h-[44px]"
                {...register("fullName")}
              />
              {errors.fullName && (
                <p className="text-xs text-dangerous">
                  {t("form.validation.fullName")}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="member-role">{t("form.role")}</Label>
              <Input
                id="member-role"
                placeholder={t("form.rolePlaceholder")}
                className="min-h-[44px]"
                {...register("role")}
              />
              {errors.role && (
                <p className="text-xs text-dangerous">
                  {t("form.validation.role")}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="member-bio">{t("form.bio")}</Label>
                <span className="text-xs text-muted">
                  {bioValue.length}/280
                </span>
              </div>
              <Textarea
                id="member-bio"
                rows={3}
                placeholder={t("form.bioPlaceholder")}
                {...register("bio")}
              />
              {errors.bio && (
                <p className="text-xs text-dangerous">
                  {t("form.validation.bio")}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="member-linkedin">{t("form.linkedin")}</Label>
                <Input
                  id="member-linkedin"
                  type="url"
                  placeholder={t("form.linkedinPlaceholder")}
                  className="min-h-[44px]"
                  {...register("linkedin")}
                />
                {errors.linkedin && (
                  <p className="text-xs text-dangerous">
                    {t("form.validation.linkedin")}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="member-github">{t("form.github")}</Label>
                <Input
                  id="member-github"
                  type="url"
                  placeholder={t("form.githubPlaceholder")}
                  className="min-h-[44px]"
                  {...register("github")}
                />
                {errors.github && (
                  <p className="text-xs text-dangerous">
                    {t("form.validation.github")}
                  </p>
                )}
              </div>
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
                disabled={isSaving}
                className="min-h-[44px]"
              >
                {t("form.cancel")}
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="brand-gradient min-h-[44px] text-white"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="me-2 size-4 animate-spin" />
                    {t("form.saving")}
                  </>
                ) : editingMember ? (
                  t("form.saveEdit")
                ) : (
                  t("form.saveCreate")
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deletingMember)}
        onOpenChange={(open) => {
          if (!open) setDeletingMember(null);
        }}
      >
        <DialogContent className="border-border bg-card text-text sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold">
              {t("deleteDialog.title")}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted">
              {t("deleteDialog.desc", {
                name: deletingMember?.fullName ?? "",
              })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingMember(null)}
              disabled={isDeleting}
              className="min-h-[44px]"
            >
              {t("deleteDialog.cancel")}
            </Button>
            <Button
              type="button"
              onClick={confirmDelete}
              disabled={isDeleting}
              className="min-h-[44px] bg-dangerous text-white hover:bg-dangerous/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="me-2 size-4 animate-spin" />
                  {t("deleteDialog.deleting")}
                </>
              ) : (
                t("deleteDialog.confirm")
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
