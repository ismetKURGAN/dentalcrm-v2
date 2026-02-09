"use client";

import * as React from "react";
import createCache from "@emotion/cache";
import { useServerInsertedHTML } from "next/navigation";
import { CacheProvider } from "@emotion/react";
import { ThemeProvider, createTheme, PaletteMode } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

// Tema context'i
export const ThemeModeContext = React.createContext({
  toggleTheme: () => {},
  mode: "dark" as PaletteMode,
});

// Tema oluşturucu
const getDesignTokens = (mode: PaletteMode) => ({
  palette: {
    mode,
    ...(mode === "dark"
      ? {
          // KOYU TEMA - Yeşil tonları
          primary: { main: "#10B981", light: "#34D399", dark: "#059669" },
          secondary: { main: "#6366F1" },
          background: {
            default: "#0F1419",
            paper: "#1A2332",
          },
          text: {
            primary: "#F9FAFB",
            secondary: "#9CA3AF",
          },
          divider: "rgba(255, 255, 255, 0.08)",
          action: {
            hover: "rgba(16, 185, 129, 0.08)",
            selected: "rgba(16, 185, 129, 0.16)",
          },
        }
      : {
          // AÇIK TEMA
          primary: { main: "#10B981", light: "#34D399", dark: "#059669" },
          secondary: { main: "#6366F1" },
          background: {
            default: "#F3F4F6",
            paper: "#FFFFFF",
          },
          text: {
            primary: "#111827",
            secondary: "#6B7280",
          },
          divider: "rgba(0, 0, 0, 0.08)",
          action: {
            hover: "rgba(16, 185, 129, 0.08)",
            selected: "rgba(16, 185, 129, 0.16)",
          },
        }),
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: '"Inter", "Public Sans", sans-serif',
    fontSize: 14,
    h4: { fontWeight: 700, fontSize: "1.75rem" },
    h5: { fontWeight: 700, fontSize: "1.25rem" },
    h6: { fontWeight: 600, fontSize: "1rem" },
    body1: { fontSize: "0.95rem" },
    body2: { fontSize: "0.85rem" },
    button: { textTransform: "none" as const, fontWeight: 600 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          boxShadow: "none",
          borderRadius: 10,
          padding: "10px 20px",
          "&:hover": {
            boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)",
          },
        },
        contained: {
          background: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          borderRadius: 16,
          ...(mode === "dark"
            ? {
                border: "1px solid rgba(255, 255, 255, 0.06)",
                boxShadow: "0 4px 24px rgba(0, 0, 0, 0.4)",
              }
            : {
                border: "1px solid rgba(0, 0, 0, 0.06)",
                boxShadow: "0 4px 24px rgba(0, 0, 0, 0.06)",
              }),
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          ...(mode === "dark"
            ? {
                background: "linear-gradient(145deg, #1A2332 0%, #151D2A 100%)",
                border: "1px solid rgba(255, 255, 255, 0.06)",
              }
            : {
                background: "#FFFFFF",
                border: "1px solid rgba(0, 0, 0, 0.06)",
              }),
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        size: "small",
        variant: "outlined",
      },
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 10,
            transition: "all 0.2s",
            "&.Mui-focused fieldset": {
              borderColor: "#10B981",
              boxShadow: "0 0 0 3px rgba(16, 185, 129, 0.15)",
            },
          },
        },
      },
    },
    MuiSelect: {
      defaultProps: { size: "small" },
      styleOverrides: {
        root: {
          borderRadius: 10,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 600 },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          margin: "2px 8px",
          "&.Mui-selected": {
            backgroundColor: "rgba(16, 185, 129, 0.15)",
            "&:hover": {
              backgroundColor: "rgba(16, 185, 129, 0.2)",
            },
          },
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          ...(mode === "dark"
            ? {
                background: "linear-gradient(180deg, #1A2332 0%, #0F1419 100%)",
                borderRight: "1px solid rgba(255, 255, 255, 0.06)",
              }
            : {
                background: "#FFFFFF",
                borderRight: "1px solid rgba(0, 0, 0, 0.08)",
              }),
        },
      },
    },
  },
});

export default function ThemeRegistry({ children }: { children: React.ReactNode }) {
  // Tema modu state'i - localStorage'dan oku veya varsayılan dark
  const [mode, setMode] = React.useState<PaletteMode>("dark");

  // Client-side'da localStorage'dan tema tercihini oku
  React.useEffect(() => {
    const savedMode = localStorage.getItem("themeMode") as PaletteMode;
    if (savedMode) {
      setMode(savedMode);
    }
  }, []);

  // Tema değiştirme fonksiyonu
  const themeContext = React.useMemo(
    () => ({
      toggleTheme: () => {
        setMode((prevMode) => {
          const newMode = prevMode === "light" ? "dark" : "light";
          localStorage.setItem("themeMode", newMode);
          return newMode;
        });
      },
      mode,
    }),
    [mode]
  );

  // Tema oluştur
  const theme = React.useMemo(() => createTheme(getDesignTokens(mode)), [mode]);

  const [{ cache, flush }] = React.useState(() => {
    const cache = createCache({ key: "mui" });
    cache.compat = true;
    const prevInsert = cache.insert;
    let inserted: string[] = [];
    cache.insert = (...args) => {
      const serialized = args[1];
      if (cache.inserted[serialized.name] === undefined) {
        inserted.push(serialized.name);
      }
      return prevInsert(...args);
    };
    const flush = () => {
      const prevInserted = inserted;
      inserted = [];
      return prevInserted;
    };
    return { cache, flush };
  });

  useServerInsertedHTML(() => {
    const names = flush();
    if (names.length === 0) return null;
    let styles = "";
    for (const name of names) {
      styles += cache.inserted[name];
    }
    return (
      <style
        key={cache.key}
        data-emotion={`${cache.key} ${names.join(" ")}`}
        dangerouslySetInnerHTML={{ __html: styles }}
      />
    );
  });

  return (
    <CacheProvider value={cache}>
      <ThemeModeContext.Provider value={themeContext}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          {children}
        </ThemeProvider>
      </ThemeModeContext.Provider>
    </CacheProvider>
  );
}