// Keep the old creator service offline until its catalog, previews and packages
// have all been restored. This flag never affects the game's /v1/forge.
export const archiveOnline =
  process.env.LEGACY_MAPS_ENABLED === "true" &&
  !!process.env.NEXT_PUBLIC_MAP_SERVICE_URL;
