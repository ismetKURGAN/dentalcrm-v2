"use client";

import React, { useState, useEffect, useContext } from "react";
import { useRouter } from "next/navigation";
import { 
  Box, Paper, Typography, Stack, Avatar, Button, Chip, IconButton, CircularProgress, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Card, useTheme, LinearProgress, Badge
} from "@mui/material";

import GroupIcon from "@mui/icons-material/Group";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import DescriptionIcon from "@mui/icons-material/Description";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import PhoneCallbackIcon from '@mui/icons-material/PhoneCallback';
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import ReceiptIcon from "@mui/icons-material/Receipt";
import AssignmentIcon from "@mui/icons-material/Assignment";
import EmailIcon from "@mui/icons-material/Email";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import BarChartIcon from "@mui/icons-material/BarChart";
import { useI18n } from "./components/I18nProvider";
import { ThemeModeContext } from "./components/ThemeRegistry";

// GRAFİK
import { 
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell, PieChart, Pie
} from "recharts";

// Üst kartlar için temel tanım
const BASE_STATS = [
  { key: "customers", titleKey: "dashboard.card.customers", icon: <GroupIcon />, color: "#6366f1", lightBg: "rgba(99, 102, 241, 0.1)" },
  { key: "sales", titleKey: "dashboard.card.sales", icon: <ShoppingCartIcon />, color: "#10b981", lightBg: "rgba(16, 185, 129, 0.1)" },
  { key: "offers", titleKey: "dashboard.card.offers", icon: <DescriptionIcon />, color: "#f59e0b", lightBg: "rgba(245, 158, 11, 0.1)" },
  { key: "conversion", titleKey: "dashboard.card.conversion", icon: <TrendingUpIcon />, color: "#ec4899", lightBg: "rgba(236, 72, 153, 0.1)" },
];

// Başlangıç için demo grafik verisi (gerçek veriler gelene kadar)
const INITIAL_CHART_DATA = [
  { name: 'Oca', musteri: 400, teklif: 240, satis: 20 }, { name: 'Şub', musteri: 300, teklif: 139, satis: 30 },
  { name: 'Mar', musteri: 500, teklif: 380, satis: 50 }, { name: 'Nis', musteri: 278, teklif: 190, satis: 40 },
  { name: 'May', musteri: 589, teklif: 280, satis: 60 }, { name: 'Haz', musteri: 439, teklif: 200, satis: 50 },
  { name: 'Tem', musteri: 549, teklif: 330, satis: 70 }, { name: 'Ağu', musteri: 400, teklif: 250, satis: 45 },
  { name: 'Eyl', musteri: 300, teklif: 180, satis: 30 }, { name: 'Eki', musteri: 600, teklif: 400, satis: 90 },
  { name: 'Kas', musteri: 800, teklif: 500, satis: 120 }, { name: 'Ara', musteri: 950, teklif: 600, satis: 150 },
];

const MONTH_LABELS_TR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

function buildChartData(customers: any[]): { name: string; musteri: number; teklif: number; satis: number; donusum: number }[] {
  const now = new Date();
  const buckets: { name: string; musteri: number; teklif: number; satis: number; donusum: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const idx = d.getMonth();
    buckets.push({ name: MONTH_LABELS_TR[idx], musteri: 0, teklif: 0, satis: 0, donusum: 0 });
  }

  const startDate = new Date(now.getFullYear(), now.getMonth() - 11, 1).getTime();

  customers.forEach((c: any) => {
    const created = c.createdAt ? new Date(c.createdAt).getTime() : NaN;
    if (!created || isNaN(created) || created < startDate) return;

    const d = new Date(created);
    const diffMonths = (d.getFullYear() - now.getFullYear()) * 12 + (d.getMonth() - now.getMonth());
    const indexFromEnd = 11 + diffMonths;
    if (indexFromEnd < 0 || indexFromEnd > 11) return;

    const bucket = buckets[indexFromEnd];
    bucket.musteri += 1;

    const status: string = (c.status || '').toString().toLowerCase();
    if (status.includes('teklif')) {
      bucket.teklif += 1;
    }
    if (status.includes('satış') || status.includes('satis') || status.includes('sale')) {
      bucket.satis += 1;
    }
  });

  // Dönüşüm oranı hesapla
  buckets.forEach(b => {
    b.donusum = b.teklif > 0 ? Math.round((b.satis / b.teklif) * 100) : 0;
  });

  return buckets;
}

// Status dağılımı için
function buildStatusData(customers: any[]): { name: string; value: number; color: string }[] {
  const statusMap: { [key: string]: number } = {};
  
  customers.forEach((c: any) => {
    const status = c.status || 'Belirsiz';
    statusMap[status] = (statusMap[status] || 0) + 1;
  });

  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#ef4444', '#84cc16'];
  
  return Object.entries(statusMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, value], idx) => ({
      name: name.length > 12 ? name.slice(0, 12) + '...' : name,
      value,
      color: colors[idx % colors.length]
    }));
}

export default function Dashboard() {
  const router = useRouter();
  const theme = useTheme();
  const { mode } = useContext(ThemeModeContext);
  const { t, language } = useI18n();
  const [reminders, setReminders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState<any[]>(INITIAL_CHART_DATA);
  const [statusData, setStatusData] = useState<{ name: string; value: number; color: string }[]>([]);
  const [chartTab, setChartTab] = useState<'trend' | 'status'>('trend');
  const [statsValues, setStatsValues] = useState({
    customers: 0,
    offers: 0,
    sales: 0,
    conversion: 0,
  });
  const [statsTrends, setStatsTrends] = useState({
    customers: 0,
    offers: 0,
    sales: 0,
    conversion: 0,
  });

  // --- CANLI HATIRLATICI VERİSİ ---
  useEffect(() => {
    const fetchReminders = async () => {
      try {
        const res = await fetch("/api/crm", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();

          // Filtreleme: Reminder objesi var mı ve enabled true mu?
          const active = data.filter((c: any) => c.reminder && c.reminder.enabled === true);

          // Sıralama (Tarih formatını güvenli parse ediyoruz)
          active.sort((a: any, b: any) => {
            const dateA = new Date(a.reminder.datetime).getTime() || 0;
            const dateB = new Date(b.reminder.datetime).getTime() || 0;
            return dateA - dateB; // Yakın tarih üstte
          });

          setReminders(active);

          // Grafik için son 12 ayı hesapla
          try {
            const computed = buildChartData(data);
            setChartData(computed);
            
            // Status dağılımı
            const statusDistribution = buildStatusData(data);
            setStatusData(statusDistribution);

            // Son 2 ay üzerinden trend yüzdeleri (müşteri, teklif, satış, dönüşüm)
            if (computed.length >= 2) {
              const prev = computed[computed.length - 2];
              const last = computed[computed.length - 1];

              const pct = (current: number, previous: number) => {
                if (previous <= 0) return current > 0 ? 100 : 0;
                return ((current - previous) / previous) * 100;
              };

              const customersTrend = pct(last.musteri, prev.musteri);
              const offersTrend = pct(last.teklif, prev.teklif);
              const salesTrend = pct(last.satis, prev.satis);

              const prevConvBase = prev.teklif || 0;
              const lastConvBase = last.teklif || 0;
              const prevConv = prevConvBase > 0 ? (prev.satis / prevConvBase) * 100 : 0;
              const lastConv = lastConvBase > 0 ? (last.satis / lastConvBase) * 100 : 0;
              const conversionTrend = prevConv === 0 ? (lastConv > 0 ? 100 : 0) : ((lastConv - prevConv) / prevConv) * 100;

              setStatsTrends({
                customers: customersTrend,
                offers: offersTrend,
                sales: salesTrend,
                conversion: conversionTrend,
              });
            }
          } catch (e) {
            console.error("Chart data hesaplanırken hata", e);
          }

          // Üst kartlar için gerçek istatistikler
          try {
            const totalCustomers = Array.isArray(data) ? data.length : 0;
            const offers = Array.isArray(data)
              ? data.filter((c: any) => (c.status || '').toString().toLowerCase().includes('teklif')).length
              : 0;
            const sales = Array.isArray(data)
              ? data.filter((c: any) => {
                  const s = (c.status || '').toString().toLowerCase();
                  return s.includes('satış') || s.includes('satis') || s.includes('sale');
                }).length
              : 0;
            const conversion = offers > 0 ? (sales / offers) * 100 : 0;

            setStatsValues({
              customers: totalCustomers,
              offers,
              sales,
              conversion,
            });
          } catch (e) {
            console.error("Stats hesaplanırken hata", e);
          }
        }
      } catch (error) {
        console.error("Hata:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchReminders();
  }, []);

  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: '100%',
        overflowX: 'hidden',
        p: { xs: 2, md: 4 },
        minHeight: "100vh",
        position: "relative",
        // Premium gradient background
        background: mode === "dark"
          ? "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)"
          : "linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #f1f5f9 100%)",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: mode === "dark"
            ? "radial-gradient(ellipse at top right, rgba(99, 102, 241, 0.08) 0%, transparent 50%), radial-gradient(ellipse at bottom left, rgba(16, 185, 129, 0.05) 0%, transparent 50%)"
            : "radial-gradient(ellipse at top right, rgba(99, 102, 241, 0.05) 0%, transparent 50%), radial-gradient(ellipse at bottom left, rgba(16, 185, 129, 0.03) 0%, transparent 50%)",
          pointerEvents: "none",
        },
      }}
    >
      {/* Header - Compact */}
      <Box sx={{ mb: 2.5, position: "relative", zIndex: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1.5}>
          <Box>
            <Stack direction="row" spacing={0.75} alignItems="center" mb={0.5}>
              <Typography 
                variant="h6" 
                fontWeight={700} 
                sx={{ 
                  background: mode === "dark"
                    ? "linear-gradient(135deg, #fff 0%, #c7d2fe 100%)"
                    : "linear-gradient(135deg, #1e1b4b 0%, #6366f1 100%)",
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  fontSize: "1.1rem",
                }}
              >
                Kontrol Paneli
              </Typography>
              <AutoAwesomeIcon sx={{ color: "#6366f1", fontSize: 16 }} />
            </Stack>
            <Typography variant="caption" sx={{ color: mode === "dark" ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)", fontSize: "0.75rem" }}>
              Güncel performans özeti
            </Typography>
          </Box>
          <Chip
            size="small"
            icon={<AccessTimeIcon sx={{ fontSize: 12 }} />}
            label={new Date().toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric', month: 'short' })}
            sx={{
              background: mode === "dark" ? "rgba(255,255,255,0.04)" : "rgba(99, 102, 241, 0.08)",
              color: mode === "dark" ? "rgba(255,255,255,0.7)" : "#6366f1",
              fontWeight: 500,
              fontSize: "0.65rem",
              height: 24,
              border: "1px solid",
              borderColor: mode === "dark" ? "rgba(255,255,255,0.08)" : "rgba(99, 102, 241, 0.15)",
            }}
          />
        </Stack>
      </Box>

      {/* İSTATİSTİK KARTLARI - Compact */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 2,
          mb: 2.5,
          width: '100%',
          position: "relative",
          zIndex: 1,
        }}
      >
        {BASE_STATS.map((stat, index) => {
          const value = (() => {
            switch (stat.key) {
              case 'customers':
                return statsValues.customers.toLocaleString('tr-TR');
              case 'sales':
                return statsValues.sales.toLocaleString('tr-TR');
              case 'offers':
                return statsValues.offers.toLocaleString('tr-TR');
              case 'conversion':
                return `%${statsValues.conversion.toFixed(1)}`;
              default:
                return '-';
            }
          })();

          const rawTrend = (() => {
            switch (stat.key) {
              case 'customers':
                return statsTrends.customers;
              case 'sales':
                return statsTrends.sales;
              case 'offers':
                return statsTrends.offers;
              case 'conversion':
                return statsTrends.conversion;
              default:
                return 0;
            }
          })();

          const isPositive = rawTrend >= 0;

          return (
            <Box
              key={stat.key}
              sx={{
                p: 2,
                borderRadius: 2.5,
                position: "relative",
                overflow: "hidden",
                background: mode === "dark"
                  ? "rgba(255, 255, 255, 0.03)"
                  : "rgba(255, 255, 255, 0.7)",
                backdropFilter: "blur(16px)",
                border: "1px solid",
                borderColor: mode === "dark" ? "rgba(255,255,255,0.06)" : "rgba(99, 102, 241, 0.08)",
                transition: 'all 0.25s ease',
                cursor: "pointer",
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: mode === 'dark' 
                    ? `0 12px 24px rgba(0,0,0,0.3)` 
                    : `0 12px 24px rgba(99, 102, 241, 0.12)`,
                  borderColor: stat.color,
                },
                "&::before": {
                  content: '""',
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 2,
                  background: `linear-gradient(90deg, ${stat.color} 0%, ${stat.color}80 100%)`,
                  opacity: 0,
                  transition: "opacity 0.2s",
                },
                "&:hover::before": {
                  opacity: 1,
                },
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box sx={{ flex: 1 }}>
                  <Typography 
                    variant="caption" 
                    sx={{ 
                      color: mode === "dark" ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.45)",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                      fontSize: "0.65rem",
                    }} 
                  >
                    {t(stat.titleKey)}
                  </Typography>
                  <Typography 
                    variant="h5" 
                    fontWeight={700} 
                    sx={{ 
                      color: mode === "dark" ? "#fff" : "#1e1b4b",
                      my: 0.75,
                      fontSize: "1.25rem",
                    }}
                  >
                    {value}
                  </Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        px: 0.75,
                        py: 0.25,
                        borderRadius: 1,
                        bgcolor: isPositive ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                      }}
                    >
                      {isPositive ? (
                        <ArrowUpwardIcon sx={{ fontSize: 12, color: '#10B981' }} />
                      ) : (
                        <ArrowDownwardIcon sx={{ fontSize: 12, color: '#EF4444' }} />
                      )}
                      <Typography
                        variant="caption"
                        fontWeight={600}
                        sx={{ color: isPositive ? '#10B981' : '#EF4444', ml: 0.25, fontSize: "0.65rem" }}
                      >
                        {Math.abs(rawTrend).toFixed(1)}%
                      </Typography>
                    </Box>
                  </Stack>
                </Box>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 2,
                    background: `linear-gradient(135deg, ${stat.color} 0%, ${stat.color}cc 100%)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: `0 4px 12px ${stat.color}30`,
                    '& svg': { color: '#fff', fontSize: 18 },
                    position: "relative",
                    "&::after": {
                      content: '""',
                      position: "absolute",
                      inset: -3,
                      borderRadius: 5,
                      background: `linear-gradient(135deg, ${stat.color}40, transparent)`,
                      filter: "blur(8px)",
                      zIndex: -1,
                    },
                  }}
                >
                  {stat.icon}
                </Box>
              </Stack>
            </Box>
          );
        })}
      </Box>

      {/* ALT KISIM: GRAFİK VE HATIRLATICILAR + HIZLI İŞLEMLER */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 2, width: '100%', position: "relative", zIndex: 1 }}>
        
        {/* GRAFİK - Yeni Tasarım */}
        <Box
          sx={{
            borderRadius: 2.5,
            display: 'flex',
            flexDirection: 'column',
            flex: { xs: '1 1 100%', lg: '2 1 0' },
            minWidth: 0,
            background: mode === "dark"
              ? "rgba(255, 255, 255, 0.03)"
              : "rgba(255, 255, 255, 0.7)",
            backdropFilter: "blur(16px)",
            border: "1px solid",
            borderColor: mode === "dark" ? "rgba(255,255,255,0.06)" : "rgba(99, 102, 241, 0.08)",
            overflow: "hidden",
          }}
        >
          {/* Grafik Header */}
          <Box sx={{ 
            p: 1.5, 
            borderBottom: "1px solid",
            borderColor: mode === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: 1.5,
                  background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <BarChartIcon sx={{ color: "#fff", fontSize: 14 }} />
              </Box>
              <Typography variant="body2" fontWeight={600} sx={{ color: mode === "dark" ? "#fff" : "#1e1b4b", fontSize: "0.8rem" }}>
                Performans Analizi
              </Typography>
            </Stack>
            
            {/* Tab Butonları */}
            <Stack direction="row" spacing={0.5}>
              <Box
                onClick={() => setChartTab('trend')}
                sx={{
                  px: 1.5,
                  py: 0.5,
                  borderRadius: 1.5,
                  cursor: "pointer",
                  fontSize: "0.65rem",
                  fontWeight: 600,
                  transition: "all 0.2s",
                  background: chartTab === 'trend' 
                    ? "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)"
                    : mode === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)",
                  color: chartTab === 'trend' ? "#fff" : mode === "dark" ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.6)",
                }}
              >
                Trend
              </Box>
              <Box
                onClick={() => setChartTab('status')}
                sx={{
                  px: 1.5,
                  py: 0.5,
                  borderRadius: 1.5,
                  cursor: "pointer",
                  fontSize: "0.65rem",
                  fontWeight: 600,
                  transition: "all 0.2s",
                  background: chartTab === 'status' 
                    ? "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)"
                    : mode === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)",
                  color: chartTab === 'status' ? "#fff" : mode === "dark" ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.6)",
                }}
              >
                Durum
              </Box>
            </Stack>
          </Box>

          {/* Grafik İçeriği */}
          <Box sx={{ display: "flex", flex: 1, minHeight: 0 }}>
            {/* Ana Grafik */}
            <Box sx={{ flex: 1, p: 1.5, minWidth: 0, height: { xs: 350, md: 420 } }}>
              {chartTab === 'trend' ? (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity={0.9}/>
                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0.4}/>
                      </linearGradient>
                      <linearGradient id="barGradient2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity={0.9}/>
                        <stop offset="100%" stopColor="#10b981" stopOpacity={0.4}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={mode === "dark" ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"} />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: mode === "dark" ? 'rgba(255,255,255,0.4)' : '#9ca3af', fontSize: 9 }} 
                      interval={0}
                    />
                    <YAxis 
                      yAxisId="left"
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: mode === "dark" ? 'rgba(255,255,255,0.4)' : '#9ca3af', fontSize: 9 }}
                    />
                    <YAxis 
                      yAxisId="right"
                      orientation="right"
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: mode === "dark" ? 'rgba(255,255,255,0.4)' : '#9ca3af', fontSize: 9 }}
                      domain={[0, 100]}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: 8, 
                        border: 'none', 
                        boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                        background: mode === "dark" ? "rgba(30, 27, 75, 0.95)" : "rgba(255,255,255,0.95)",
                        fontSize: 11,
                        padding: "8px 12px",
                      }}
                      labelStyle={{ color: mode === "dark" ? "#fff" : "#1e1b4b", fontWeight: 600, marginBottom: 4 }}
                      formatter={(value: any, name: string) => {
                        if (name === 'Dönüşüm') return [`${value}%`, name];
                        return [value, name];
                      }}
                    />
                    <Legend 
                      verticalAlign="top" 
                      height={28}
                      iconSize={8}
                      wrapperStyle={{ fontSize: 10, paddingBottom: 4 }}
                      formatter={(value) => <span style={{ color: mode === "dark" ? "rgba(255,255,255,0.7)" : "#6b7280" }}>{value}</span>}
                    />
                    <Bar 
                      yAxisId="left"
                      dataKey="musteri" 
                      name="Müşteri" 
                      fill="url(#barGradient)" 
                      radius={[3, 3, 0, 0]}
                      maxBarSize={20}
                    />
                    <Bar 
                      yAxisId="left"
                      dataKey="satis" 
                      name="Satış" 
                      fill="url(#barGradient2)" 
                      radius={[3, 3, 0, 0]}
                      maxBarSize={20}
                    />
                    <Line 
                      yAxisId="right"
                      type="monotone" 
                      dataKey="donusum" 
                      name="Dönüşüm" 
                      stroke="#ec4899" 
                      strokeWidth={2}
                      dot={{ fill: "#ec4899", strokeWidth: 0, r: 3 }}
                      activeDot={{ r: 5, fill: "#ec4899" }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={{ stroke: mode === "dark" ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.3)", strokeWidth: 1 }}
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: 8, 
                        border: 'none', 
                        boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                        background: mode === "dark" ? "rgba(30, 27, 75, 0.95)" : "rgba(255,255,255,0.95)",
                        fontSize: 11,
                      }}
                      formatter={(value: any) => [`${value} müşteri`, 'Sayı']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Box>

            {/* Mini İstatistikler - Sağ Panel */}
            <Box sx={{ 
              width: 140, 
              borderLeft: "1px solid",
              borderColor: mode === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)",
              p: 1.5,
              display: { xs: 'none', md: 'flex' },
              flexDirection: "column",
              gap: 1,
            }}>
              <Typography variant="caption" sx={{ color: mode === "dark" ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)", fontSize: "0.6rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Bu Ay Özet
              </Typography>
              
              {/* Mini Stat Cards */}
              {[
                { label: "Yeni Müşteri", value: chartData[chartData.length - 1]?.musteri || 0, color: "#6366f1", icon: <GroupIcon sx={{ fontSize: 12 }} /> },
                { label: "Satış", value: chartData[chartData.length - 1]?.satis || 0, color: "#10b981", icon: <ShoppingCartIcon sx={{ fontSize: 12 }} /> },
                { label: "Teklif", value: chartData[chartData.length - 1]?.teklif || 0, color: "#f59e0b", icon: <DescriptionIcon sx={{ fontSize: 12 }} /> },
                { label: "Dönüşüm", value: `${chartData[chartData.length - 1]?.donusum || 0}%`, color: "#ec4899", icon: <TrendingUpIcon sx={{ fontSize: 12 }} /> },
              ].map((stat, idx) => (
                <Box
                  key={idx}
                  sx={{
                    p: 1,
                    borderRadius: 1.5,
                    background: mode === "dark" ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
                    border: "1px solid",
                    borderColor: mode === "dark" ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)",
                  }}
                >
                  <Stack direction="row" spacing={0.75} alignItems="center" mb={0.5}>
                    <Box sx={{ color: stat.color }}>{stat.icon}</Box>
                    <Typography variant="caption" sx={{ color: mode === "dark" ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)", fontSize: "0.55rem" }}>
                      {stat.label}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" fontWeight={700} sx={{ color: stat.color, fontSize: "0.9rem" }}>
                    {stat.value}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>

        {/* SAĞ PANEL: HIZLI İŞLEMLER + HATIRLATICILAR - Compact */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, flex: { xs: '1 1 100%', lg: '1 1 0' } }}>
          
          {/* HIZLI İŞLEMLER - Compact */}
          <Box
            sx={{
              p: 1.5,
              borderRadius: 2.5,
              background: mode === "dark"
                ? "rgba(255, 255, 255, 0.03)"
                : "rgba(255, 255, 255, 0.7)",
              backdropFilter: "blur(16px)",
              border: "1px solid",
              borderColor: mode === "dark" ? "rgba(255,255,255,0.06)" : "rgba(99, 102, 241, 0.08)",
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center" mb={1.5}>
              <Box
                sx={{
                  width: 24,
                  height: 24,
                  borderRadius: 1.5,
                  background: "linear-gradient(135deg, #10b981 0%, #06b6d4 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <RocketLaunchIcon sx={{ color: "#fff", fontSize: 12 }} />
              </Box>
              <Typography variant="body2" fontWeight={600} sx={{ color: mode === "dark" ? "#fff" : "#1e1b4b", fontSize: "0.8rem" }}>
                Hızlı İşlemler
              </Typography>
            </Stack>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1 }}>
              {[
                { icon: <PersonAddIcon />, label: 'Müşteri', path: '/customers', color: '#10b981' },
                { icon: <WhatsAppIcon />, label: 'WhatsApp', path: '/whatsapp', color: '#25d366' },
                { icon: <CalendarTodayIcon />, label: 'Randevu', path: '/appointments', color: '#6366f1' },
                { icon: <BarChartIcon />, label: 'Raporlar', path: '/reports', color: '#f59e0b' },
              ].map((action, idx) => (
                <Box
                  key={idx}
                  onClick={() => router.push(action.path)}
                  sx={{
                    p: 1.25,
                    borderRadius: 2,
                    background: mode === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 0.75,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    border: '1px solid',
                    borderColor: mode === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)",
                    '&:hover': {
                      background: `${action.color}12`,
                      borderColor: action.color,
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: 2,
                      background: `linear-gradient(135deg, ${action.color} 0%, ${action.color}cc 100%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      '& svg': { color: '#fff', fontSize: 16 },
                    }}
                  >
                    {action.icon}
                  </Box>
                  <Typography variant="caption" fontWeight={500} sx={{ color: mode === "dark" ? "rgba(255,255,255,0.75)" : "#374151", fontSize: "0.65rem" }}>
                    {action.label}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          {/* HATIRLATICILAR - Genişletilmiş */}
          <Box
            sx={{
              borderRadius: 2.5,
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              minHeight: 320,
              background: mode === "dark"
                ? "rgba(255, 255, 255, 0.03)"
                : "rgba(255, 255, 255, 0.7)",
              backdropFilter: "blur(16px)",
              border: "1px solid",
              borderColor: mode === "dark" ? "rgba(255,255,255,0.06)" : "rgba(99, 102, 241, 0.08)",
            }}
          >
            <Box sx={{ p: 1.5, borderBottom: '1px solid', borderColor: mode === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)", display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                sx={{
                  width: 24,
                  height: 24,
                  borderRadius: 1.5,
                  background: "linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <NotificationsActiveIcon sx={{ color: "#fff", fontSize: 12 }} />
              </Box>
              <Typography variant="body2" fontWeight={600} sx={{ color: mode === "dark" ? "#fff" : "#1e1b4b", fontSize: "0.8rem", flex: 1 }}>
                {t('dashboard.reminders.title')}
              </Typography>
              <Chip 
                label={reminders.length} 
                size="small" 
                sx={{ 
                  background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                  color: "#fff",
                  fontWeight: 600,
                  height: 18,
                  fontSize: "0.6rem",
                  "& .MuiChip-label": { px: 0.75 },
                }} 
              />
            </Box>
          
          <Box sx={{ overflowY: 'auto', flexGrow: 1 }}>
            {loading ? (
              <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
                <CircularProgress size={20} />
              </Box>
            ) : reminders.length === 0 ? (
              <Box
                sx={{
                  p: 2,
                  textAlign: "center",
                  color: "#9ca3af",
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <CalendarTodayIcon sx={{ fontSize: 28, mb: 0.5, opacity: 0.5 }} />
                <Typography variant="caption">{t('dashboard.reminders.empty')}</Typography>
              </Box>
            ) : (
              <List disablePadding>
                {reminders.map((item) => {
                  const dateObj = new Date(item.reminder.datetime);
                  const isValidDate = !isNaN(dateObj.getTime());
                  const isPast = isValidDate && dateObj < new Date();

                  // Not içinde "Telefon Görüşmesi" geçiyor mu?
                  const isPhoneCall =
                    item.reminder.notes?.toLowerCase().includes("telefon") ||
                    item.reminder.notes?.toLowerCase().includes("görüşme");

                  return (
                    <ListItem key={item.id} disablePadding divider sx={{ borderColor: 'divider' }}>
                      <ListItemButton
                        onClick={() => router.push(`/customers/${item.id}`)}
                        sx={{
                          '&:hover': { bgcolor: 'action.hover' },
                          bgcolor: isPast 
                            ? (mode === 'dark' ? 'rgba(239, 68, 68, 0.1)' : '#fef2f2')
                            : 'transparent',
                          opacity: isPast ? 0.85 : 1,
                        }}
                      >
                      <ListItemIcon sx={{ minWidth: 40 }}>
                        {isPhoneCall ? (
                          <Avatar sx={{ width: 32, height: 32, bgcolor: 'rgba(16, 185, 129, 0.15)', color: 'primary.main' }}>
                            <PhoneCallbackIcon fontSize="small" />
                          </Avatar>
                        ) : (
                          <Avatar sx={{ width: 32, height: 32, bgcolor: 'rgba(99, 102, 241, 0.15)', color: '#6366F1' }}>
                            {item.name?.charAt(0).toUpperCase() || "?"}
                          </Avatar>
                        )}
                      </ListItemIcon>

                      <ListItemText
                        primary={
                          <Box display="flex" justifyContent="space-between">
                            <Typography variant="subtitle2" fontWeight={600} color="text.primary">
                              {item.name}
                            </Typography>
                            <Typography
                              variant="caption"
                              color={isPast ? "error" : "primary"}
                              fontWeight={500}
                            >
                              {isValidDate
                                ? dateObj.toLocaleString('tr-TR', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })
                                : "Tarih Yok"}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            noWrap
                            sx={{ maxWidth: '250px', fontSize: '0.85rem' }}
                          >
                            {item.reminder.notes || t('dashboard.reminders.noNote')}
                          </Typography>
                        }
                      />
                      <ArrowForwardIosIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                      </ListItemButton>
                    </ListItem>
                  );
                })}
              </List>
            )}
          </Box>
        </Box>
        </Box>

      </Box>
    </Box>
  );
}