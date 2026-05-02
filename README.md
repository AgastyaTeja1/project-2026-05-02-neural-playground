# Neural Playground 🧠

[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.1-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Tests](https://img.shields.io/badge/Tests-77%20passing-4ade80?style=flat-square)](./tests/)
[![License](https://img.shields.io/badge/License-MIT-a855f7?style=flat-square)](LICENSE)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?style=flat-square&logo=docker&logoColor=white)](Dockerfile)

> **Train neural networks visually in the browser — watch weights update, activations fire, and decision boundaries form in real-time.**

---

## Problem Statement

Understanding how neural networks actually *learn* is a black box for most developers, students, and ML practitioners. Traditional approaches require Python environments, heavy libraries like TensorFlow or PyTorch, and produce static plots that don't capture the dynamic nature of training.

Neural Playground solves this by bringing the entire training process to life in the browser. Every weight update, every activation firing, every decision boundary shift happens in real-time with stunning visualizations — no installation required, no Python environment needed, nothing to configure.

Whether you're a student trying to understand backpropagation, a developer experimenting with architectures, or an educator building intuition for deep learning concepts, Neural Playground gives you an interactive sandbox where you can see, not just read about, how neural networks work.

The project implements a complete, from-scratch neural network engine in TypeScript — no ML frameworks, no black boxes. Every matrix multiply, every gradient computation, every optimizer step is transparent and visualized.

---

## Features

- **Real-time Decision Boundary Heatmap** — watch the network's classification boundary shift and sharpen as training progresses, rendered as a live canvas gradient
- **Animated Network Architecture Visualization** — SVG diagram shows every neuron's activation value and connection weight (thickness = magnitude, color = sign) during training
- **6 Training Datasets** — XOR, Circle, Spiral (hard), Moon, Checkerboard, Gaussian blobs, each with difficulty ratings
- **4 Optimizers from Scratch** — SGD, Adam (with bias correction), RMSprop, and Momentum — all implemented in pure TypeScript
- **6 Activation Functions** — ReLU, Sigmoid, Tanh, Linear, Leaky ReLU, Swish — each with correct forward and derivative computation
- **Live Loss & Accuracy Charts** — separate curves for train/validation sets update every animation frame
- **Weight Distribution Histogram** — real-time histogram of all network weights to detect vanishing/exploding gradients
- **Dynamic Architecture Builder** — add/remove hidden layers (1–6), set neurons per layer (1–8), change activation per layer — architecture rebuilds live
- **Full Hyperparameter Control** — learning rate, L2 regularization, batch size, optimizer, loss function — all adjustable mid-training
- **Glassmorphism + Dark UI** — frosted glass panels, gradient accents, animated node glow, grid background, neubrutalism stat cards

---

## Tech Stack

| Technology | Purpose | Why chosen |
|---|---|---|
| **React 18** | UI framework | Concurrent features, hooks-based state management |
| **TypeScript 5.4 (strict)** | Type safety | Prevents gradient shape errors, makes NN logic reliable |
| **Vite 5** | Build tool | Sub-second HMR, optimized production bundles |
| **Tailwind CSS 3.4** | Styling | Utility-first, dark mode, custom animations |
| **Framer Motion 11** | Animations | Spring physics for layer add/remove, smooth tab transitions |
| **Recharts 2** | Charts | Composable, performant React charts for loss/accuracy |
| **Custom NN Engine** | ML backend | Zero dependency, full transparency, browser-native |
| **Vitest 1.3** | Testing | Vite-native, fast, TypeScript-first |
| **nginx:alpine** | Production server | Static SPA serving with gzip and caching headers |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Browser (React SPA)                       │
│                                                              │
│  ┌─────────────┐  ┌──────────────────┐  ┌───────────────┐  │
│  │   Left Panel│  │   Center Panel   │  │  Right Panel  │  │
│  │             │  │                  │  │               │  │
│  │ DatasetSel  │  │ Tab: Boundary    │  │  Controls     │  │
│  │ NetworkConf │  │ Tab: Loss Chart  │  │  StatsPanel   │  │
│  │             │  │ Tab: Accuracy    │  │  How It Works │  │
│  │             │  │ Tab: Weights     │  │               │  │
│  │             │  │                  │  │               │  │
│  │             │  │ NetworkCanvas    │  │               │  │
│  └──────┬──────┘  └────────┬─────────┘  └───────┬───────┘  │
│         │                  │                     │          │
│  ┌──────▼──────────────────▼─────────────────────▼──────┐  │
│  │                    React Hooks Layer                  │  │
│  │   useNetwork (config, arch mutations)                 │  │
│  │   useTraining (RAF loop, metrics, dataset state)      │  │
│  └────────────────────────┬──────────────────────────────┘  │
│                           │                                  │
│  ┌────────────────────────▼──────────────────────────────┐  │
│  │              Neural Network Engine (src/lib/nn/)       │  │
│  │                                                        │  │
│  │  NeuralNetwork     Activations     Losses              │  │
│  │  ├─ forward()      ├─ relu         ├─ mse              │  │
│  │  ├─ backward()     ├─ sigmoid      ├─ bce              │  │
│  │  ├─ trainBatch()   ├─ tanh         └─ cross-entropy    │  │
│  │  ├─ trainEpoch()   ├─ linear                           │  │
│  │  └─ predict()      ├─ leakyrelu   Datasets             │  │
│  │                    └─ swish        ├─ xor               │  │
│  │  Optimizers                        ├─ circle            │  │
│  │  ├─ SGD                            ├─ spiral            │  │
│  │  ├─ Adam (bias corrected)          ├─ moon              │  │
│  │  ├─ RMSprop                        ├─ checkerboard      │  │
│  │  └─ Momentum                       └─ gaussian          │  │
│  └────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                    requestAnimationFrame
                              │
              ┌───────────────▼───────────────┐
              │    Training Loop               │
              │    5 epochs / frame            │
              │    ~60fps visualization        │
              └───────────────────────────────┘
```

---

## Project Structure

```
neural-playground/
├── src/
│   ├── components/
│   │   ├── Header.tsx              # Top nav with dark mode toggle
│   │   ├── NetworkCanvas.tsx       # SVG visualization of network weights/activations
│   │   ├── DecisionBoundary.tsx    # Canvas heatmap showing classification regions
│   │   ├── LossChart.tsx           # Recharts loss/accuracy line charts
│   │   ├── DatasetSelector.tsx     # 6-dataset grid with difficulty badges
│   │   ├── NetworkConfig.tsx       # Architecture builder + hyperparameter sliders
│   │   ├── TrainingControls.tsx    # Start/Pause/Resume/Stop/Reset buttons
│   │   ├── StatsPanel.tsx          # Live metric cards (loss, accuracy, epoch, params)
│   │   └── WeightHistogram.tsx     # Real-time weight distribution bar chart
│   ├── hooks/
│   │   ├── useNetwork.ts           # Network config state + architecture mutations
│   │   └── useTraining.ts          # RAF training loop, metrics, dataset management
│   ├── lib/
│   │   ├── nn/
│   │   │   ├── network.ts          # Full NN: forward, backprop, training, optimizers
│   │   │   ├── activations.ts      # ReLU, Sigmoid, Tanh, Linear, LeakyReLU, Swish
│   │   │   ├── losses.ts           # MSE, Binary CE, Cross-Entropy
│   │   │   └── index.ts            # Re-exports
│   │   └── datasets.ts             # 6 dataset generators + metadata
│   ├── types/
│   │   └── index.ts                # All TypeScript interfaces and type aliases
│   ├── App.tsx                     # Root layout: 3-column responsive grid
│   ├── main.tsx                    # React entry point
│   ├── index.css                   # Global styles, Tailwind base, custom components
│   └── test-setup.ts               # Vitest global test setup
├── tests/
│   ├── activations.test.ts         # 23 tests for all activation functions
│   ├── losses.test.ts              # 14 tests for loss functions
│   ├── network.test.ts             # 20 tests for NeuralNetwork class
│   ├── datasets.test.ts            # 16 tests for dataset generators
│   └── integration.test.ts         # 4 end-to-end training tests
├── public/
│   └── favicon.svg                 # Neural network icon
├── Dockerfile                      # Multi-stage: build → nginx:alpine
├── docker-compose.yml              # Production: port 3000
├── docker-compose.dev.yml          # Dev: hot-reload on port 5173
├── nginx.conf                      # nginx with gzip, caching, SPA routing
├── package.json                    # Dependencies + scripts
├── tsconfig.json                   # TypeScript strict mode
├── tsconfig.node.json              # Node-side TS config for Vite
├── vite.config.ts                  # Vite + Vitest configuration
├── tailwind.config.js              # Custom colors, animations, fonts
├── postcss.config.js               # PostCSS with autoprefixer
├── .eslintrc.cjs                   # ESLint with TypeScript rules
├── .prettierrc                     # Prettier formatting
├── .env.example                    # Environment variable documentation
└── .gitignore
```

---

## Quick Start (Docker)

```bash
# Clone the repository
git clone https://github.com/AgastyaTeja1/project-2026-05-02-neural-playground.git
cd project-2026-05-02-neural-playground

# Copy environment file
cp .env.example .env

# Build and run (production mode)
docker-compose up -d

# Visit the app
open http://localhost:3000
```

---

## Local Development Setup

### Prerequisites

- **Node.js** 20+ ([download](https://nodejs.org/))
- **npm** 10+

### Install

```bash
git clone https://github.com/AgastyaTeja1/project-2026-05-02-neural-playground.git
cd project-2026-05-02-neural-playground
npm install
```

### Configure

```bash
cp .env.example .env
# No required env vars — all config is in-browser
```

### Run

```bash
npm run dev
# → http://localhost:5173
```

### Test

```bash
npm test                    # Run all 77 tests once
npm run test:watch          # Watch mode
npm run test:coverage       # Generate coverage report
```

### Build

```bash
npm run build               # TypeScript check + Vite production build
npm run preview             # Preview production build locally
```

### Lint

```bash
npm run lint                # ESLint check
npm run lint:fix            # ESLint auto-fix
npm run format              # Prettier format
npm run typecheck           # TypeScript type check only
```

---

## Environment Variables

| Variable | Required | Default | Description | Example |
|---|---|---|---|---|
| `VITE_APP_TITLE` | No | `Neural Playground` | Browser tab title | `My Neural Lab` |
| `VITE_APP_VERSION` | No | `1.0.0` | Version shown in header | `2.0.0` |
| `VITE_DEFAULT_LEARNING_RATE` | No | `0.03` | Initial learning rate | `0.01` |
| `VITE_DEFAULT_EPOCHS` | No | `1000` | Target epoch count | `500` |
| `VITE_DEFAULT_BATCH_SIZE` | No | `32` | Initial batch size | `16` |
| `VITE_ENABLE_ANALYTICS` | No | `false` | Enable usage analytics | `true` |
| `VITE_MAX_NEURONS_PER_LAYER` | No | `8` | Max neurons selector limit | `16` |
| `VITE_MAX_HIDDEN_LAYERS` | No | `6` | Max hidden layers | `8` |

All `VITE_` variables are embedded at build time (not runtime). They are safe to commit to `.env.example` — never store secrets in frontend env vars.

---

## Neural Network Engine

The entire ML engine is implemented from scratch in TypeScript with no external ML libraries.

### Forward Pass

```
Input → [W₁·x + b₁] → σ₁ → [W₂·a₁ + b₂] → σ₂ → ... → ŷ
```

Each layer computes: `aₗ = σₗ(Wₗ · aₗ₋₁ + bₗ)`

### Backpropagation

Using chain rule, error propagates backward:
```
δₗ = (Wₗ₊₁ᵀ · δₗ₊₁) ⊙ σ'ₗ(zₗ)
∂L/∂Wₗ = δₗ · aₗ₋₁ᵀ + λWₗ   (L2 reg term)
∂L/∂bₗ = δₗ
```

### Optimizers

| Optimizer | Update Rule | Best for |
|---|---|---|
| SGD | `w ← w - lr·∇w` | Simple problems, baselines |
| Momentum | `v ← β·v - lr·∇w; w ← w + v` | Escaping local minima |
| RMSprop | `w ← w - lr·∇w / (√(E[g²]) + ε)` | Non-stationary problems |
| Adam | Bias-corrected first + second moments | Default, most robust |

### Weight Initialization

- **He initialization** for ReLU, LeakyReLU, Swish: `w ~ N(0, √(2/fanIn))`
- **Xavier initialization** for Sigmoid, Tanh, Linear: `w ~ N(0, √(2/(fanIn+fanOut)))`

---

## Datasets

| Dataset | Pattern | Difficulty | Description |
|---|---|---|---|
| XOR ⊕ | Quadrant alternation | Easy | Non-linearly separable, requires hidden layer |
| Circle ◎ | Inner vs outer ring | Easy | Circular decision boundary |
| Moon 🌙 | Two crescents | Medium | Overlapping nonlinear clusters |
| Gaussian ○ | 4 blobs in quadrants | Medium | Overlapping Gaussian distributions |
| Spiral 🌀 | Interleaved spirals | Hard | Requires deep network and many epochs |
| Checkerboard ♟ | 2×2 checker | Hard | Multiple disconnected decision regions |

All datasets support configurable sample size and 80/20 train/val split.

---

## Design System

### Color Palette

| Token | Hex | Usage |
|---|---|---|
| `neural-500` | `#6366f1` | Primary accent, connections, active states |
| `neural-950` | `#1e1b4b` | App background |
| `accent-cyan` | `#06b6d4` | Class 1 data points, val metrics |
| `accent-purple` | `#8b5cf6` | Gradient accents, swish activation |
| `accent-pink` | `#ec4899` | Class 0 data points, tanh |
| `accent-emerald` | `#10b981` | Accuracy metrics, success states |

### Typography

- **Inter** — UI text, numbers, labels
- **JetBrains Mono** — metric values, code, activation names, epoch counter

### Design Trends Implemented

1. **Glassmorphism** — All panels use `backdrop-blur-md bg-white/[0.04] border border-white/10` for frosted glass effect
2. **Motion UI** — Framer Motion spring animations for layer add/remove, tab transitions, stat card entrance; `AnimatePresence` for exit animations
3. **Micro-interactions** — All buttons have `whileTap={{ scale: 0.97 }}`, sliders have glowing thumb on hover, neuron circles pulse during training
4. **Gradient accents** — Stat cards use diagonal gradient backgrounds; Start button uses `bg-gradient-to-r from-neural-600 to-neural-500`
5. **Dark mode** — Full dark theme with `html.dark` class toggle, light mode supported via Tailwind `darkMode: 'class'`
6. **Neubrutalism elements** — Stat cards use bold colored backgrounds with `opacity-10` gradients and strong contrast value text
7. **Skeleton loaders** — `shimmer-bg` utility applied to loading states
8. **3D hover effects** — Node glow filter `feGaussianBlur` creates depth illusion on active neurons

---

## Performance

- **Training loop** runs via `requestAnimationFrame` — 5 epochs per frame at ~60fps for smooth animation
- **Decision boundary** rendered on a 70×70 canvas grid (4,900 forward passes per frame), using `imageRendering: pixelated` for sharp boundaries
- **Recharts** configured with `isAnimationActive={false}` for the loss chart to prevent re-animation on every data update
- **Metrics history** capped at 500 entries to prevent unbounded memory growth
- **Bundle splitting** — vendor, charts, and motion chunks separated for optimal caching
- **Gzip compression** enabled in nginx for all static assets
- **1-year cache headers** on all hashed JS/CSS/font assets

---

## Security

- **No backend** — pure client-side SPA, zero attack surface for server vulnerabilities
- **No user data transmitted** — all computation happens in-browser, no telemetry
- **nginx security headers** — `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `X-XSS-Protection`
- **No eval or dynamic code execution** — neural network runs pure TS math, no `eval()`
- **No secrets** — no API keys, no authentication, nothing sensitive

---

## Deployment

### Docker (Recommended)

```bash
docker-compose up -d   # Runs on http://localhost:3000
```

### Railway

```bash
railway new
railway link
railway up
# Railway auto-detects Dockerfile
```

### Fly.io

```bash
fly launch --dockerfile Dockerfile
fly deploy
```

### Vercel / Netlify

```bash
# Build command: npm run build
# Output dir: dist
# No environment variables required
```

### VPS (nginx)

```bash
npm run build
scp -r dist/* user@server:/var/www/neural-playground/
# Point nginx root to /var/www/neural-playground
# Add try_files $uri /index.html for SPA routing
```

---

## Known Limitations

- **No GPU acceleration** — pure CPU in-browser; 1000+ neuron networks will be slow
- **No multi-class output** — binary classification only (single sigmoid output neuron)
- **No save/export of trained weights** — weights are lost on page refresh (planned: localStorage)
- **Training pauses when tab is hidden** — browsers throttle requestAnimationFrame for background tabs
- **Spiral dataset needs deep network** — shallow networks (1–2 layers) often fail to solve it
- **No batch normalization** — can make very deep networks unstable at high learning rates
- **Max 8 neurons per layer / 6 layers** — intentional constraint to keep visualization readable

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Write tests for new functionality
4. Ensure all tests pass: `npm test`
5. Ensure build succeeds: `npm run build`
6. Ensure lint passes: `npm run lint`
7. Submit a pull request

### Coding Standards

- TypeScript strict mode — no `any` without justification
- Vitest tests for all library functions
- Components: functional + hooks only, no class components
- State: keep in hooks, pass via props to pure components
- No inline styles except when values are computed dynamically
- Follow existing file naming: `PascalCase.tsx` for components, `camelCase.ts` for utils

---

## License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">
  <p>Built with ❤️ and pure TypeScript math</p>
  <p>
    <a href="https://github.com/AgastyaTeja1/project-2026-05-02-neural-playground">GitHub</a>
  </p>
</div>
