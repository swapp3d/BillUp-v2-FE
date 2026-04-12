import { SxProps } from '@mui/material';
import { CSSProperties } from 'react';

export const colors = {
    primary: '#FAC253',
    primaryHover: '#FFD583',
    secondary: '#C892DF',
    danger: '#ef4444',
    dangerHover: '#dc2626',
    heading: '#1f2937',
    body: '#374151',
    muted: '#6b7280',
} as const;

// Gradient backgrounds
export const backgrounds: Record<string, string> = {
    // login, register
    greenCyan: `
        radial-gradient(ellipse at top left,    rgba(187,247,208,0.45) 0%, transparent 55%),
        radial-gradient(ellipse at bottom right, rgba(103,232,249,0.35) 0%, transparent 55%),
        radial-gradient(ellipse at top right,    rgba(254,240,138,0.28) 0%, transparent 45%),
        #ffffff`,

    // bills, payments
    yellowPurple: `
        radial-gradient(ellipse at top left,     rgba(254,240,138,0.45) 0%, transparent 55%),
        radial-gradient(ellipse at bottom right, rgba(192,132,252,0.32) 0%, transparent 55%),
        radial-gradient(ellipse at top right,    rgba(167,243,208,0.28) 0%, transparent 45%),
        #ffffff`,

    // residencies
    blueMint: `
        radial-gradient(ellipse at top left,     rgba(191,219,254,0.5)  0%, transparent 55%),
        radial-gradient(ellipse at bottom right, rgba(187,247,208,0.38) 0%, transparent 55%),
        radial-gradient(ellipse at top right,    rgba(254,240,138,0.2)  0%, transparent 40%),
        #ffffff`,

    // company dashboard, create-bill
    greenMint: `
        radial-gradient(ellipse at top right,   rgba(254,240,138,0.42) 0%, transparent 55%),
        radial-gradient(ellipse at bottom left, rgba(167,243,208,0.38) 0%, transparent 55%),
        radial-gradient(ellipse at top left,    rgba(191,219,254,0.22) 0%, transparent 40%),
        #ffffff`,

    // main/home
    yellowPink: `
        radial-gradient(ellipse at top left,     rgba(254,240,138,0.42) 0%, transparent 55%),
        radial-gradient(ellipse at bottom right, rgba(249,168,212,0.32) 0%, transparent 55%),
        radial-gradient(ellipse at bottom left,  rgba(167,243,208,0.25) 0%, transparent 45%),
        #ffffff`,

    // invoice
    pinkMint: `
        radial-gradient(ellipse at top right,    rgba(254,240,138,0.4)  0%, transparent 55%),
        radial-gradient(ellipse at bottom left,  rgba(249,168,212,0.32) 0%, transparent 55%),
        radial-gradient(ellipse at top left,     rgba(167,243,208,0.2)  0%, transparent 40%),
        #ffffff`,
};

//Glass panel as CSSProperties
export const glassPaneCss: CSSProperties = {
    backgroundColor: 'rgba(255,255,255,0.58)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.75)',
    borderRadius: '16px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
};

//Glass panel as MUI sx
export const glassPaneSx: SxProps = {
    bgcolor: 'rgba(255,255,255,0.58)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.75)',
    borderRadius: 4,
    boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
};

//MUI primary button
export const primaryBtnSx: SxProps = {
    backgroundColor: colors.primary,
    color: '#fff',
    textTransform: 'none',
    fontWeight: 600,
    fontFamily: 'var(--font-body)',
    borderRadius: '8px',
    transition: 'all 0.18s ease',
    '&:hover': {
        backgroundColor: colors.primaryHover,
        transform: 'translateY(-2px)',
        boxShadow: '0 4px 14px rgba(16,185,129,0.28)',
    },
    '&:active': { transform: 'scale(0.96)' },
};

//MUI danger button
export const dangerBtnSx: SxProps = {
    color: colors.danger,
    borderColor: colors.danger,
    textTransform: 'none',
    fontWeight: 600,
    fontFamily: 'var(--font-body)',
    '&:hover': { backgroundColor: '#fee2e2', borderColor: colors.dangerHover },
};

//Badge helpers used across pages
export const statusClasses: Record<string, string> = {
    PAID:     'bg-green-100 text-green-800',
    OPEN:     'bg-yellow-100 text-yellow-800',
    FAILED:   'bg-red-100 text-red-800',
    Active:   'bg-green-100 text-green-800',
    Inactive: 'bg-gray-100 text-gray-500',
    Primary:  'bg-emerald-100 text-emerald-800',
    Secondary:'bg-gray-100 text-gray-600',
};

export const priorityClasses: Record<string, string> = {
    LOW:     'bg-blue-100 text-blue-800',
    MEDIUM:  'bg-yellow-100 text-yellow-800',
    HIGH:    'bg-orange-100 text-orange-800',
    OVERDUE: 'bg-red-100 text-red-800',
};
