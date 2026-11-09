"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import { Button } from "@/shared/components/ui/button";

const themes = [
  { value: "system", label: "Theo thiết bị", icon: Monitor },
  { value: "light", label: "Sáng", icon: Sun },
  { value: "dark", label: "Tối", icon: Moon },
];
const subscribe = () => () => {};

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const selected = mounted ? theme : "system";
  const active = themes.find(({ value }) => value === selected) ?? themes[0];
  const Icon = active.icon;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button variant="ghost" size="icon" className="theme-trigger" />
        }
        aria-label={`Giao diện: ${active.label}`}
        title={`Giao diện: ${active.label}`}
        disabled={!mounted}
      >
        <Icon aria-hidden="true" size={18} />
      </PopoverTrigger>
      <PopoverContent align="end" className="theme-popover">
        <PopoverTitle className="px-3 py-1 text-xs text-muted-foreground">
          Giao diện
        </PopoverTitle>
        <ThemeOptions
          selected={selected}
          onSelect={(value) => {
            setTheme(value);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

function ThemeOptions({
  selected,
  onSelect,
}: {
  selected: string | undefined;
  onSelect: (value: string) => void;
}) {
  return (
    <div
      className="flex flex-col gap-1"
      role="group"
      aria-label="Chọn giao diện"
    >
      {themes.map(({ value, label, icon: Icon }) => (
        <Button
          key={value}
          variant="ghost"
          className="theme-option"
          aria-pressed={selected === value}
          onClick={() => onSelect(value)}
        >
          <Icon aria-hidden="true" size={16} />
          <span className="flex-1 text-left">{label}</span>
          {selected === value ? <Check aria-hidden="true" size={16} /> : null}
        </Button>
      ))}
    </div>
  );
}
