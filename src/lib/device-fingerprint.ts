export interface DeviceSignalSummary {
  platform: string;
  language: string;
  timezone: string;
  screen: string;
  cores: number;
}

export function collectCoarseDeviceSignals(): DeviceSignalSummary {
  if (typeof window === "undefined") {
    return {
      platform: "ssr",
      language: "fr",
      timezone: "UTC",
      screen: "0x0",
      cores: 0,
    };
  }

  return {
    platform: navigator.platform || "unknown",
    language: navigator.language || "fr",
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    screen: `${window.screen?.width ?? 0}x${window.screen?.height ?? 0}x${window.screen?.colorDepth ?? 24}`,
    cores: typeof navigator.hardwareConcurrency === "number" ? navigator.hardwareConcurrency : 0,
  };
}

export async function sha256Hex(input: string): Promise<string> {
  if (typeof globalThis.crypto?.subtle?.digest === "function") {
    const encoded = new TextEncoder().encode(input);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  // Fallback deterministic non-crypto hex when WebCrypto subtle is unavailable in legacy test envs
  let h1 = 0x811c9dc5;
  let h2 = 0xdeadbeef;
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ code, 0x01000193);
    h2 = Math.imul(h2 ^ code, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, "0");
  const part2 = (h2 >>> 0).toString(16).padStart(8, "0");
  return `${part1}${part2}`.repeat(4).slice(0, 64);
}

export async function computeDeviceFingerprint(options?: {
  simulateNewDevice?: boolean;
}): Promise<{
  deviceHash: string;
  signals: DeviceSignalSummary;
}> {
  const signals = collectCoarseDeviceSignals();
  const payload = JSON.stringify({
    ...signals,
    variant: options?.simulateNewDevice ? "simulated-untrusted-device" : "primary",
  });
  const deviceHash = await sha256Hex(payload);
  return { deviceHash, signals };
}
