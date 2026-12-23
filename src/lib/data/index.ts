import { env } from "@/lib/config/env";
import type { DataProvider } from "@/lib/data/repositories/interfaces";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { createMockDataProvider } from "./providers/mock";
import { createMongoDataProvider } from "./providers/mongodb";
import { createSupabaseDataProvider } from "./providers/supabase";

let cachedProvider: DataProvider | null = null;

export function getDataProvider(): DataProvider {
  if (cachedProvider) return cachedProvider;
  const provider = isSupabaseConfigured()
    ? createSupabaseDataProvider()
    : env.DATA_PROVIDER === "mongodb"
      ? createMongoDataProvider()
      : createMockDataProvider();
  cachedProvider = provider;
  return provider;
}
