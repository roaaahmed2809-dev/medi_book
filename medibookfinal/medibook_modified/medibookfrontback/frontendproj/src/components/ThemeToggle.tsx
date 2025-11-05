import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

export const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button variant="ghost" size="sm" className="w-9 h-9 p-0">
        <div className="h-4 w-4" />
      </Button>
    );
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => {
        console.log('Theme toggle clicked, current theme:', theme);
        const newTheme = theme === "dark" ? "light" : "dark";
        console.log('Setting theme to:', newTheme);
        setTheme(newTheme);
      }}
      className="w-9 h-9 p-0 hover:bg-secondary/80 transition-all duration-300"
    >
      {theme === "dark" ? (
        <Sun className="h-4 w-4 text-accent transition-transform duration-300 rotate-0 scale-100" />
      ) : (
        <Moon className="h-4 w-4 text-accent transition-transform duration-300 rotate-0 scale-100" />
      )}
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
};