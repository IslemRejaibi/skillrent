import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6C3BFF',
          hover: '#5A2FE0',
          light: '#EDE8FF',
        },
        accent: {
          DEFAULT: '#FFD600',
          hover: '#E6C000',
        },
        success: { DEFAULT: '#00C896', light: '#E0FBF4' },
        warning: { DEFAULT: '#FF8C42', light: '#FFF1E6' },
        danger: { DEFAULT: '#FF4757', light: '#FFE8EA' },
        info: { DEFAULT: '#3D8EFF', light: '#E8F1FF' },
        background: '#F8F7FF',
        surface: { DEFAULT: '#FFFFFF', 2: '#F1F0FA', 3: '#E8E6F5' },
        border: { DEFAULT: '#E4E2F5', strong: '#C8C5E8' },
        text: {
          primary: '#1A1730',
          secondary: '#6B6890',
          muted: '#A09EC0',
          inverse: '#FFFFFF',
        },
        'background-dark': '#0F0E1A',
        'surface-dark': '#1A1830',
        'surface-2-dark': '#231F3A',
        'surface-3-dark': '#2E2A4A',
        'border-dark': '#2E2A4A',
        'border-strong-dark': '#3D3860',
        'text-primary-dark': '#F0EEFF',
        'text-secondary-dark': '#9B98C0',
        'text-muted-dark': '#6B6890',
        skill: {
          tech: '#3D8EFF',
          design: '#FF6B9D',
          education: '#00C896',
          home: '#FF8C42',
          health: '#FF4757',
          music: '#9B59B6',
          culinary: '#E67E22',
          sport: '#27AE60',
          legal: '#2C3E50',
          other: '#7F8C8D',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      fontSize: {
        xs: ['11px', { lineHeight: '1.4' }],
        sm: ['13px', { lineHeight: '1.5' }],
        base: ['15px', { lineHeight: '1.6' }],
        lg: ['17px', { lineHeight: '1.5' }],
        xl: ['20px', { lineHeight: '1.4' }],
        '2xl': ['24px', { lineHeight: '1.3' }],
        '3xl': ['30px', { lineHeight: '1.2' }],
        '4xl': ['38px', { lineHeight: '1.1' }],
        display: ['52px', { lineHeight: '1.05' }],
      },
      borderRadius: {
        xs: '4px',
        sm: '6px',
        md: '12px',
        lg: '16px',
        xl: '24px',
        '2xl': '32px',
      },
      boxShadow: {
        xs: '0 1px 2px rgba(108,59,255,0.06)',
        sm: '0 1px 3px rgba(108,59,255,0.08)',
        md: '0 4px 16px rgba(108,59,255,0.12)',
        lg: '0 8px 32px rgba(108,59,255,0.16)',
        xl: '0 20px 60px rgba(108,59,255,0.20)',
        glow: '0 0 0 3px rgba(108,59,255,0.15)',
      },
      spacing: {
        '4.5': '18px',
        '13': '52px',
        '15': '60px',
        '18': '72px',
      },
      letterSpacing: {
        tighter: '-0.03em',
        tight: '-0.01em',
        caps: '0.02em',
      },
      animation: {
        'pulse-violet': 'pulse-violet 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-up': 'slide-up 0.3s ease-out',
        'fade-in': 'fade-in 0.3s ease-out',
        'scale-in': 'scale-in 0.2s ease-out',
        'surge-flame': 'surge-flame 1.5s ease-in-out infinite',
      },
      keyframes: {
        'pulse-violet': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(108,59,255,0.4)' },
          '70%': { boxShadow: '0 0 0 10px rgba(108,59,255,0)' },
        },
        'slide-up': {
          from: { transform: 'translateY(8px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'scale-in': {
          from: { transform: 'scale(0.95)', opacity: '0' },
          to: { transform: 'scale(1)', opacity: '1' },
        },
        'surge-flame': {
          '0%, 100%': { transform: 'scaleY(1) scaleX(1)' },
          '50%': { transform: 'scaleY(1.1) scaleX(0.95)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
