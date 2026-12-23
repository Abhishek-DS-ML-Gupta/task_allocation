"use client";

import React, { useState } from "react";
import { Key, X } from "@phosphor-icons/react";
import { ApiSettings, LLMProvider } from "@/types/allocation";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ApiSettings;
  onSave: (next: ApiSettings) => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  settings,
  onSave,
}: SettingsModalProps) {
  const [provider, setProvider] = useState<LLMProvider>(settings.provider);
  const [apiKey, setApiKey] = useState(settings.apiKey);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ provider, apiKey: apiKey.trim() });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-[20px] border border-[#FFFFFF] dark:border-zinc-800 bg-[#FAFAFA] dark:bg-zinc-900 p-[25.72px]">
        <div className="flex items-center justify-between pb-[11.65px] border-b border-[#EDEDED] dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <Key size={18} weight="fill" className="text-[#FF2F00]" />
            <h3 className="text-[22px] font-normal leading-[1.3] text-[#000000] dark:text-zinc-100">
              API Key Settings
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-[31px] w-[31px] rounded-full bg-[#EDEDED] dark:bg-zinc-800 flex items-center justify-center text-[#000000] dark:text-zinc-200 cursor-pointer"
          >
            <X size={15} weight="bold" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-[22.95px] space-y-[16px]">
          <div>
            <label className="block text-[14px] font-normal text-[#000000] dark:text-zinc-300 mb-1.5">
              Routing Engine Provider
            </label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value as LLMProvider)}
              className="w-full rounded-[20px] border border-[#FFFFFF] dark:border-zinc-800 bg-[#FFFFFF] dark:bg-zinc-950 px-4 py-3 text-[14px] font-normal text-[#000000] dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#FF2F00]/40"
            >
              <option value="auto">Auto (Env / Header Key → Heuristic Fallback)</option>
              <option value="groq">Groq API (llama-3.3-70b-versatile)</option>
              <option value="gemini">Google Gemini (gemini-4-hydrogen)</option>
              <option value="heuristic">Deterministic Heuristic Engine Only</option>
            </select>
          </div>

          <div>
            <label className="block text-[14px] font-normal text-[#000000] dark:text-zinc-300 mb-1.5">
              Custom API Key (Optional)
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="gsk_... or AIza..."
              className="w-full rounded-[20px] border border-[#FFFFFF] dark:border-zinc-800 bg-[#FFFFFF] dark:bg-zinc-950 px-4 py-3 text-[14px] font-normal text-[#000000] dark:text-zinc-100 placeholder:text-[#666666] dark:placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#FF2F00]/40"
            />
          </div>

          <div className="flex items-center justify-end gap-[7.65px] pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-[#EDEDED] dark:bg-zinc-800 px-[22.95px] h-[31px] text-[14px] font-normal text-[#000000] dark:text-zinc-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#FF2F00] hover:opacity-90 px-[22.95px] h-[33px] text-[14px] font-normal text-[#000000] cursor-pointer"
            >
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
