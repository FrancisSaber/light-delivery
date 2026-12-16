import type { RegionMode } from "@/lib/demoMode";

export interface ChannelCapabilities {
  region: RegionMode;
  primaryChannelLabel: string;
  supportedChannels: string[];
  enableWecomArchive: boolean;
  enableWhatsAppTemplate: boolean;
  currencySymbol: string;
  currencyUnit: string;
}

export const REGION_CAPABILITIES: Record<RegionMode, ChannelCapabilities> = {
  cn: {
    region: "cn",
    primaryChannelLabel: "企业微信",
    supportedChannels: ["企业微信", "网页咨询窗", "WhatsApp"],
    enableWecomArchive: true,
    enableWhatsAppTemplate: false,
    currencySymbol: "¥",
    currencyUnit: "元",
  },
  global: {
    region: "global",
    primaryChannelLabel: "WhatsApp Business",
    supportedChannels: ["WhatsApp Business", "Web Widget", "Messenger"],
    enableWecomArchive: false,
    enableWhatsAppTemplate: true,
    currencySymbol: "$",
    currencyUnit: "USD",
  },
};
