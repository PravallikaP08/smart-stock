# AlgoTrade

[![Next.js](https://img.shields.io/badge/Next.js-15.2.4-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104.1-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.8+-3776AB?style=flat-square&logo=python)](https://www.python.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1.9-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=flat-square&logo=sqlite)](https://www.sqlite.org/)

A comprehensive algorithmic trading platform featuring real-time stock data visualization, automated trading signals, and backtesting capabilities. Built with a modern Next.js frontend and FastAPI backend.

## 🌟 Features

### 📊 Real-Time Data Visualization
- Interactive stock charts with historical price data
- Live price updates via WebSocket connections
- Support for multiple time intervals and periods
- Responsive design with mobile-friendly interface

### 🤖 Algorithmic Trading Strategies
- **Moving Average Crossover Strategy**: 50-day and 200-day SMA crossover signals
- Automated buy/sell signal generation
- Real-time strategy execution with live market data
- Backtesting framework for strategy validation

### 💾 Data Management
- SQLite database for storing stock signals and historical data
- Yahoo Finance integration for reliable market data
- Efficient data caching and retrieval
- RESTful API endpoints for data access

### 🔄 Live Trading Signals
- WebSocket-based real-time signal broadcasting
- Live ticker component for monitoring market activity
- Automatic signal generation based on strategy rules
- Portfolio tracking and P&L calculations

### 🎨 Modern UI/UX
- Built with Next.js 15 and React 19
- Styled with Tailwind CSS and Radix UI components
- Dark/light theme support
- Accessible design with proper ARIA labels

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: Radix UI primitives
- **Charts**: Recharts
- **State Management**: SWR for data fetching
- **WebSocket**: Native WebSocket API with reconnection logic


### Backend
- **Framework**: FastAPI
- **Language**: Python 3.8+
- **Database**: SQLite with SQLAlchemy ORM
- **Data Source**: Yahoo Finance (yfinance library)
- **WebSocket**: FastAPI WebSocket support
- **Async**: asyncio for concurrent operations


### DevOps & Tools
- **Package Manager**: npm/pnpm for frontend, pip for backend
- **Deployment**: Vercel (frontend), compatible with cloud platforms (backend)
- **Linting**: ESLint, TypeScript strict mode
- **Version Control**: Git

## 📋 Prerequisites

- **Node.js** 18+ and npm/pnpm
- **Python** 3.8+
- **Git** for version control

## 🚀 Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd algo-trade
```

### 2. Backend Setup
```bash
# Install Python dependencies
pip install fastapi uvicorn sqlalchemy pandas yfinance

# Create database tables
python create_tables.py
```

### 3. Frontend Setup
```bash
# Install dependencies
npm install
# or
pnpm install

# Start development server
npm run dev
# or
pnpm dev
```

### 4. Environment Configuration
Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_BACKEND_URL=http://127.0.0.1:8000
```

## 📖 Usage

### Starting the Application

1. **Start the Backend**:
   ```bash
   python main.py
   ```
   The FastAPI server will start on `http://127.0.0.1:8000`

2. **Start the Frontend**:
   ```bash
   npm run dev
   ```
   The Next.js app will be available at `http://localhost:3000`

### Using the Dashboard

1. **Load Stock Data**: Enter a stock symbol (e.g., "AAPL", "BTC-USD") in the input field
2. **View Historical Charts**: The chart displays closing prices over the selected period
3. **Monitor Live Signals**: The live ticker shows real-time trading signals and market data
4. **Strategy Execution**: The backend automatically runs the moving average strategy and broadcasts signals

### API Endpoints

#### Backend API (FastAPI)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/stocks/{stock_name}` | Get stored stock data for a symbol |
| `GET` | `/history/{symbol}` | Get historical price data with optional period/interval |
| `WebSocket` | `/ws` | Real-time signal broadcasting |

#### Frontend API Routes (Next.js)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/history/[symbol]` | Proxy to backend history endpoint with Yahoo Finance fallback |
| `GET` | `/api/stocks/[symbol]` | Proxy to backend stocks endpoint |

### Example API Usage

```python
# Get historical data
import requests
response = requests.get("http://127.0.0.1:8000/history/AAPL")
data = response.json()
```

```javascript
// Frontend data fetching
const response = await fetch('/api/history/AAPL');
const data = await response.json();
```

## 🏗️ Project Structure

```
algo-trade/
├── app/                          # Next.js app directory
│   ├── api/                      # API routes
│   │   ├── history/[symbol]/     # History data proxy
│   │   └── stocks/[symbol]/      # Stock data proxy
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Main dashboard page
├── components/                   # React components
│   ├── live-ticker.tsx           # Live signal display
│   ├── stock-chart.tsx           # Chart visualization
│   ├── theme-provider.tsx        # Theme context
│   └── ui/                       # UI components (Radix)
├── configs/                      # Configuration files
│   ├── dbconfig.py               # Database configuration
│   └── stock_signals.db          # SQLite database
├── models/                       # Data models
│   └── datamodel.py              # SQLAlchemy models
├── public/                       # Static assets
├── styles/                       # Additional styles
├── connection_manager.py         # WebSocket manager
├── create_tables.py              # Database initialization
├── getdata.py                    # Data fetching utilities
├── insert_stock_data.py          # Sample data insertion
├── main.py                       # FastAPI application
├── Push_data_to_db.py            # Database operations
├── sockets.py                    # WebSocket utilities
├── stratergy.py                  # Trading strategies
└── package.json                  # Dependencies and scripts
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript strict mode for frontend code
- Use async/await for asynchronous operations
- Maintain consistent code formatting
- Add proper error handling
- Write clear commit messages

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ⚠️ Disclaimer

This software is for educational and research purposes only. It is not intended for actual trading or investment decisions. Always consult with financial professionals before making investment choices. The developers are not responsible for any financial losses incurred through the use of this software.

## 🙏 Acknowledgments

- [Yahoo Finance](https://finance.yahoo.com/) for market data
- [FastAPI](https://fastapi.tiangolo.com/) for the backend framework
- [Next.js](https://nextjs.org/) for the frontend framework
- [Radix UI](https://www.radix-ui.com/) for accessible UI components
- [Recharts](https://recharts.org/) for data visualization

---