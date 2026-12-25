/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei UI"',
          '"Noto Sans SC"',
          'system-ui',
          'sans-serif',
        ],
        serif: [
          '"Noto Serif SC"',
          '"Source Han Serif SC"',
          '"Songti SC"',
          '"STSong"',
          '"SimSun"',
          'serif',
        ],
        mono: [
          '"JetBrains Mono"',
          '"Cascadia Mono"',
          '"Consolas"',
          '"Courier New"',
          'monospace',
        ],
        bbs: [
          '"SimSun"',
          '"NSimSun"',
          '"PMingLiU"',
          '"Courier New"',
          'monospace',
        ],
      },
    },
  },
  plugins: [],
};
