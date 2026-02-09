"use client";

import { useState, useEffect, useContext } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  IconButton,
  useMediaQuery,
  useTheme,
  Avatar,
  Stack,
  Badge,
  Tooltip,
  Chip,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import BarChartIcon from "@mui/icons-material/BarChart";
import DescriptionIcon from "@mui/icons-material/Description";
import FilterListIcon from "@mui/icons-material/FilterList";
import FlagIcon from "@mui/icons-material/Flag";
import GroupIcon from "@mui/icons-material/Group";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import SettingsIcon from "@mui/icons-material/Settings";
import MenuIcon from "@mui/icons-material/Menu";
import GridViewIcon from "@mui/icons-material/GridView";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LogoutIcon from "@mui/icons-material/Logout";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";
import { useAuth } from "./AuthProvider";
import { useI18n } from "./I18nProvider";
import { ThemeModeContext } from "./ThemeRegistry";

const drawerWidth = 240;

export default function Sidebar() {
  const pathname = usePathname();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const { t } = useI18n();
  const { toggleTheme, mode } = useContext(ThemeModeContext);
  const [rolePermissions, setRolePermissions] = useState<any | null>(null);

  useEffect(() => {
    const loadPerms = async () => {
      if (!user?.roles || user.roles.length === 0) return;
      try {
        const res = await fetch("/api/roles", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const userRoles = user.roles;
        const perms: any = {};
        for (const rName of userRoles) {
          const roleDef = data.find((r: any) => r.name === rName);
          if (roleDef && roleDef.permissions) {
            Object.entries(roleDef.permissions).forEach(([key, value]) => {
              if (value) {
                perms[key] = true;
              }
            });
          }
        }
        setRolePermissions(perms);
      } catch (e) {
        // perms yoksa mevcut davranış devam etsin
      }
    };

    loadPerms();
  }, [user]);

  const hasPerm = (key: string, fallback: boolean) => {
    if (!rolePermissions) return fallback;
    if (key in rolePermissions) return !!rolePermissions[key];
    return fallback;
  };

  const allowedChatRoles = ["Admin", "Danışman", "Operasyon", "SuperAdmin"];
  const fallbackCanSeeChats = user?.roles?.some((r) => allowedChatRoles.includes(r)) ?? false;
  const canSeeChats = hasPerm("viewChats", fallbackCanSeeChats);
  const isAdmin = user?.roles?.includes("Admin") || user?.roles?.includes("SuperAdmin") || false;
  const isManager = user?.roles?.includes("Yönetici") || false;
  const isAdvisor = user?.roles?.includes("Danışman") || false;

  // --- MÜŞTERİ DETAY SAYFASINDA TAMAMEN GİZLE ---
  // Örn: /customers/123
  const isCustomerDetail =
    pathname.startsWith("/customers/") && pathname.split("/").length > 2;
  // -----------------------------------------------------

  const baseMenuItems = [
    { text: "ANA SAYFA", textKey: "sidebar.header.home", type: "header" },
    { text: "Kontrol Paneli", textKey: "sidebar.dashboard", icon: <DashboardIcon />, path: "/" },
    { text: "MÜŞTERİ İŞLEMLERİ", textKey: "sidebar.header.customers", type: "header" },
    { text: "Müşteriler", textKey: "sidebar.customers", icon: <PeopleIcon />, path: "/customers" },
    { text: "Randevular", textKey: "sidebar.appointments", icon: <CalendarMonthIcon />, path: "/appointments" },
    { text: "Doktorlar", textKey: "sidebar.doctors", icon: <LocalHospitalIcon />, path: "/doctors" },
    { text: "WHATSAPP", textKey: "sidebar.header.whatsapp", type: "header" },
    ...(
      canSeeChats
        ? [{ text: "Sohbetler", textKey: "sidebar.chats", icon: <WhatsAppIcon color="success" />, path: "/whatsapp" }]
        : []
    ),
    { text: "RAPOR", textKey: "sidebar.header.reports", type: "header" },
    { text: "İstatistikler", textKey: "sidebar.stats", icon: <BarChartIcon />, path: "/stats" },
    { text: "Raporlar", textKey: "sidebar.reports", icon: <DescriptionIcon />, path: "/reports" },
    { text: "PAZARLAMA", textKey: "sidebar.header.marketing", type: "header" },
    { text: "Segmentler", textKey: "sidebar.segments", icon: <FilterListIcon />, path: "/segments" },
    { text: "Kampanya Durumları", textKey: "sidebar.campaignStatuses", icon: <FlagIcon />, path: "/campaign-status" },
    { text: "KULLANICI İŞLEMLERİ", textKey: "sidebar.header.users", type: "header" },
    ...(
      isAdmin
        ? [{ text: "Kullanıcılar", textKey: "sidebar.users", icon: <GroupIcon />, path: "/users" }]
        : []
    ),
    { text: "Mesai Takip", textKey: "sidebar.timesheets", icon: <AccessTimeIcon />, path: "/timesheets" },
    { text: "GENEL AYARLAR", textKey: "sidebar.header.settings", type: "header" },
    { text: "Ayarlar", textKey: "sidebar.settings", icon: <SettingsIcon />, path: "/settings" },
  ];

  // Danışmanlar için bazı sekmeleri tamamen gizle
  // İstatistikler, Raporlar, Segmentler, Kampanya Durumları, Kullanıcılar, Mesai Takip, Ayarlar
  const menuItems = (() => {
    const items = [...baseMenuItems];

    // Admin / SuperAdmin / Yönetici rollerine hiçbir kısıtlama uygulama
    if (isAdmin || isManager || !isAdvisor) {
      return items;
    }

    const hiddenPaths = new Set([
      "/stats",
      "/reports",
      "/segments",
      "/campaign-status",
      "/users",
      "/timesheets",
      "/settings",
    ]);

    // İlk pass: path'e bağlı item'leri filtrele
    const filtered = items.filter((item: any) => {
      if (!item.path) return true;
      return !hiddenPaths.has(item.path);
    });

    // İkinci pass: altında hiç normal item kalmayan header'ları temizle
    const result: any[] = [];
    for (let i = 0; i < filtered.length; i++) {
      const item = filtered[i] as any;
      if (item.type === "header") {
        // Sonraki eleman bir header veya yoksa, bu header'ı atla
        const next = filtered[i + 1] as any | undefined;
        if (!next || next.type === "header") {
          continue;
        }
      }
      result.push(item);
    }

    return result;
  })();

  const isSelected = (path: string) => pathname === path;

  // Basitleştirilmiş menü (header'sız)
  const simpleMenuItems = menuItems.filter((item: any) => item.type !== "header");

  // Premium glassmorphism sidebar
  const drawerContent = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        // Ana gradient arka plan
        background: mode === "dark"
          ? "linear-gradient(165deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)"
          : "linear-gradient(165deg, #f8fafc 0%, #e0e7ff 50%, #f1f5f9 100%)",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: mode === "dark"
            ? "radial-gradient(ellipse at top left, rgba(99, 102, 241, 0.15) 0%, transparent 50%), radial-gradient(ellipse at bottom right, rgba(16, 185, 129, 0.1) 0%, transparent 50%)"
            : "radial-gradient(ellipse at top left, rgba(99, 102, 241, 0.08) 0%, transparent 50%), radial-gradient(ellipse at bottom right, rgba(16, 185, 129, 0.06) 0%, transparent 50%)",
          pointerEvents: "none",
        },
      }}
    >
      {/* Animated floating orbs - smaller */}
      <Box
        sx={{
          position: "absolute",
          width: 80,
          height: 80,
          borderRadius: "50%",
          background: "linear-gradient(135deg, rgba(99, 102, 241, 0.25) 0%, rgba(168, 85, 247, 0.15) 100%)",
          filter: "blur(30px)",
          top: -20,
          right: -20,
          animation: "float 8s ease-in-out infinite",
          "@keyframes float": {
            "0%, 100%": { transform: "translateY(0px)" },
            "50%": { transform: "translateY(15px)" },
          },
        }}
      />
      <Box
        sx={{
          position: "absolute",
          width: 50,
          height: 50,
          borderRadius: "50%",
          background: "linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(6, 182, 212, 0.15) 100%)",
          filter: "blur(20px)",
          bottom: 80,
          left: -10,
          animation: "float2 10s ease-in-out infinite",
          "@keyframes float2": {
            "0%, 100%": { transform: "translateY(0px) translateX(0px)" },
            "50%": { transform: "translateY(-10px) translateX(8px)" },
          },
        }}
      />

      {/* Logo ve Başlık - Compact */}
      <Box sx={{ p: 2, display: "flex", alignItems: "center", gap: 1.5, position: "relative", zIndex: 1 }}>
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: 2,
            background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 16px rgba(99, 102, 241, 0.3)",
            position: "relative",
            "&::after": {
              content: '""',
              position: "absolute",
              inset: -1,
              borderRadius: 2.5,
              background: "linear-gradient(135deg, rgba(99, 102, 241, 0.4), rgba(139, 92, 246, 0.2))",
              filter: "blur(6px)",
              zIndex: -1,
            },
          }}
        >
          <RocketLaunchIcon sx={{ color: "#fff", fontSize: 16 }} />
        </Box>
        <Box>
          <Typography 
            variant="subtitle2" 
            fontWeight={800} 
            sx={{ 
              background: mode === "dark"
                ? "linear-gradient(135deg, #fff 0%, #c7d2fe 100%)"
                : "linear-gradient(135deg, #1e1b4b 0%, #6366f1 100%)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              letterSpacing: "0.02em",
              fontSize: "0.9rem",
            }}
          >
            BYTNO
          </Typography>
          <Typography variant="caption" sx={{ color: mode === "dark" ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)", fontSize: "0.6rem" }}>
            CRM Suite
          </Typography>
        </Box>
      </Box>

      {/* Menü - Compact */}
      <List sx={{ flex: 1, py: 1, px: 1, position: "relative", zIndex: 1, overflowY: "auto" }}>
        {simpleMenuItems.map((item, index) => {
          const label = (item as any).textKey ? t((item as any).textKey) : item.text;
          const selected = isSelected(item.path || "");

          return (
            <ListItem key={index} disablePadding sx={{ mb: 0.25 }}>
              <ListItemButton
                component={Link}
                href={item.path || "#"}
                selected={selected}
                sx={{
                  px: 1.5,
                  py: 0.8,
                  borderRadius: 2,
                  transition: "all 0.2s ease",
                  position: "relative",
                  overflow: "hidden",
                  "&:hover": {
                    bgcolor: mode === "dark" ? "rgba(255,255,255,0.04)" : "rgba(99, 102, 241, 0.06)",
                    transform: "translateX(2px)",
                  },
                  "&.Mui-selected": {
                    background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                    boxShadow: "0 2px 12px rgba(99, 102, 241, 0.35)",
                    "&:hover": {
                      background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                    },
                    "& .MuiListItemIcon-root": {
                      color: "#fff",
                    },
                    "& .MuiListItemText-primary": {
                      color: "#fff",
                      fontWeight: 700,
                    },
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: "linear-gradient(90deg, rgba(255,255,255,0.1) 0%, transparent 100%)",
                    },
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 28,
                    color: selected 
                      ? "#fff" 
                      : mode === "dark" ? "rgba(255,255,255,0.5)" : "rgba(99, 102, 241, 0.6)",
                    transition: "all 0.2s",
                    "& svg": { fontSize: 18 },
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={label}
                  primaryTypographyProps={{
                    fontSize: "0.78rem",
                    fontWeight: selected ? 600 : 500,
                    color: selected 
                      ? "#fff" 
                      : mode === "dark" ? "rgba(255,255,255,0.75)" : "#374151",
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* Alt Kısım - Compact */}
      <Box sx={{ p: 1.5, position: "relative", zIndex: 1 }}>
        {/* Tema Değiştirici - Compact */}
        <Box
          onClick={toggleTheme}
          sx={{
            p: 1,
            mb: 1,
            borderRadius: 2,
            background: mode === "dark"
              ? "rgba(255, 255, 255, 0.03)"
              : "rgba(99, 102, 241, 0.06)",
            border: "1px solid",
            borderColor: mode === "dark" ? "rgba(255,255,255,0.05)" : "rgba(99, 102, 241, 0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            cursor: "pointer",
            transition: "all 0.2s ease",
            "&:hover": {
              background: mode === "dark"
                ? "rgba(255, 255, 255, 0.05)"
                : "rgba(99, 102, 241, 0.1)",
            },
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <Box
              sx={{
                width: 24,
                height: 24,
                borderRadius: 1.5,
                background: mode === "dark"
                  ? "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)"
                  : "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {mode === "dark" ? (
                <LightModeIcon sx={{ color: "#fff", fontSize: 14 }} />
              ) : (
                <DarkModeIcon sx={{ color: "#fff", fontSize: 14 }} />
              )}
            </Box>
            <Typography 
              variant="caption" 
              fontWeight={500} 
              sx={{ color: mode === "dark" ? "rgba(255,255,255,0.7)" : "#374151", fontSize: "0.7rem" }}
            >
              {mode === "dark" ? "Açık Tema" : "Koyu Tema"}
            </Typography>
          </Stack>
          <Box
            sx={{
              width: 32,
              height: 16,
              borderRadius: 8,
              background: mode === "dark"
                ? "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)"
                : "rgba(0,0,0,0.12)",
              position: "relative",
              transition: "all 0.2s",
            }}
          >
            <Box
              sx={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                bgcolor: "#fff",
                position: "absolute",
                top: 2,
                left: mode === "dark" ? 18 : 2,
                transition: "all 0.2s ease",
                boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
              }}
            />
          </Box>
        </Box>

        {/* Ayarlar ve Çıkış - Compact */}
        <Stack direction="row" spacing={0.5}>
          <Tooltip title="Ayarlar" arrow>
            <ListItemButton
              component={Link}
              href="/settings"
              sx={{
                flex: 1,
                px: 1.5,
                py: 0.8,
                borderRadius: 1.5,
                background: mode === "dark" ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)",
                justifyContent: "center",
                transition: "all 0.2s",
                "&:hover": {
                  background: mode === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)",
                },
              }}
            >
              <SettingsIcon sx={{ color: mode === "dark" ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.4)", fontSize: 16 }} />
            </ListItemButton>
          </Tooltip>
          <Tooltip title="Çıkış Yap" arrow>
            <ListItemButton
              sx={{
                flex: 1,
                px: 1.5,
                py: 0.8,
                borderRadius: 1.5,
                background: "rgba(239, 68, 68, 0.08)",
                justifyContent: "center",
                transition: "all 0.2s",
                "&:hover": {
                  background: "rgba(239, 68, 68, 0.15)",
                },
              }}
            >
              <LogoutIcon sx={{ color: "#ef4444", fontSize: 16 }} />
            </ListItemButton>
          </Tooltip>
        </Stack>
      </Box>
    </Box>
  );

  // Detay sayfasında sidebar'ı tamamen gizle
  if (isCustomerDetail) {
    return null;
  }

  return (
    <>
      {isMobile && (
        <IconButton
          onClick={() => setMobileOpen(true)}
          size="small"
          sx={{
            position: "fixed",
            top: 8,
            left: 8,
            zIndex: (theme) => theme.zIndex.drawer + 1,
            bgcolor: "background.paper",
            boxShadow: 2,
            "&:hover": { bgcolor: "action.hover" },
          }}
        >
          <MenuIcon fontSize="small" />
        </IconButton>
      )}

      <Drawer
        variant={isMobile ? "temporary" : "permanent"}
        open={isMobile ? mobileOpen : true}
        onClose={isMobile ? () => setMobileOpen(false) : undefined}
        ModalProps={isMobile ? { keepMounted: true } : undefined}
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            border: "none",
            background: "transparent",
          },
        }}
      >
        {drawerContent}
      </Drawer>
    </>
  );
}