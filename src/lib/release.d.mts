export type ReleaseArt = "legacy" | "date";

export type Release =
  | { version: string; art: "legacy" }
  | { version: string; art: "date"; datum: string };

export function dateOfVersion(version: string | null | undefined): string | null;

export function releaseOf(
  entry:
    | {
        datum?: string | null;
        version?: string | null;
        versionType?: ReleaseArt | null;
      }
    | null
    | undefined,
): Release | null;

export function latestRelease(
  data:
    | {
        latest?: string | null;
        latestVersion?: string | null;
        latestVersionType?: ReleaseArt | null;
      }
    | null
    | undefined,
): Release | null;

export function formatDay(datum: string, locale: string, options?: { jahr?: boolean }): string;
