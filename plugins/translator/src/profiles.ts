import type { PluginRuntimeApi } from "./types";

export type HostProfileOption = {
  profileName: string;
  displayName: string;
  isActive: boolean;
  basicModel: string;
  models: string[];
};

export async function readHostProfiles(
  api: PluginRuntimeApi,
): Promise<HostProfileOption[]> {
  if (!api.metadata?.get) return [];
  const res = await api.metadata.get("apiProfiles");
  const raw = res?.domains?.apiProfiles;
  if (!Array.isArray(raw)) return [];

  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as { profileName?: unknown }).profileName === "string" &&
        Boolean((item as { profileName: string }).profileName.trim()),
    )
    .map((profile) => {
      const profileName = String(profile.profileName).trim();
      const displayName =
        typeof profile.displayName === "string" && profile.displayName.trim()
          ? profile.displayName.trim()
          : profileName;
      const models = [profile.basicModel, profile.advancedModel].filter(
        (m): m is string => typeof m === "string" && Boolean(m.trim()),
      );
      return {
        profileName,
        displayName,
        isActive: profile.isActive === true,
        basicModel:
          typeof profile.basicModel === "string" && profile.basicModel.trim()
            ? profile.basicModel.trim()
            : "",
        models: [...new Set(models)],
      };
    });
}

export async function readHostChannelModels(
  api: PluginRuntimeApi,
  profileName: string,
): Promise<string[]> {
  if (!api.metadata?.get || !profileName) return [];
  try {
    const res = await api.metadata.get("apiModels", {
      params: { profileName },
    });
    if (res?.unknown?.includes("apiModels") || res?.denied?.apiModels) {
      return [];
    }
    const data = res?.domains?.apiModels as { models?: unknown } | undefined;
    if (!data || !Array.isArray(data.models)) return [];
    return data.models.filter(
      (m): m is string => typeof m === "string" && Boolean(m.trim()),
    );
  } catch {
    return [];
  }
}
