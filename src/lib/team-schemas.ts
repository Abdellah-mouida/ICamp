import { z } from "zod";

function createDomainUrlSchema(allowedHosts: string[]) {
  return z
    .string()
    .trim()
    .max(300)
    .optional()
    .nullable()
    .transform((value) => (value === "" || value === undefined ? null : value))
    .refine(
      (value) => {
        if (value === null) return true;
        try {
          const parsed = new URL(value);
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
      },
      { message: "invalid_domain_url" },
    );
}

export const teamMemberCreateSchema = z.object({
  fullName: z.string().trim().min(2).max(60),
  role: z.string().trim().min(2).max(60),
  bio: z.string().trim().min(1).max(280),
  linkedin: createDomainUrlSchema(["linkedin.com"]),
  github: createDomainUrlSchema(["github.com"]),
  order: z.number().int().min(0).max(1000).optional(),
});

export const teamMemberUpdateSchema = teamMemberCreateSchema.partial();

export const teamReorderSchema = z.object({
  orderedIds: z.array(z.string().trim().min(1)).min(1).max(100),
});

export type TeamMemberCreateInput = z.infer<typeof teamMemberCreateSchema>;
export type TeamMemberUpdateInput = z.infer<typeof teamMemberUpdateSchema>;
export type TeamReorderInput = z.infer<typeof teamReorderSchema>;
