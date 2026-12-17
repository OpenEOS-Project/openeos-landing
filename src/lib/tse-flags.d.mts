export type TseAvailability = {
  tseComingSoon: boolean;
  kassenmeldungComingSoon: boolean;
  tseLaunchSpotlight: boolean;
  tsePageAvailable: boolean;
};

export function resolveTseAvailability(raw?: {
  tse?: string;
  kassenmeldung?: string;
}): TseAvailability;

export const KM_SOON: "kmSoon";

export function kmKey(key: string, kmSoon: boolean, has: (key: string) => boolean): string;
