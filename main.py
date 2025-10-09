# main.py
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Depends
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import uvicorn
import asyncio
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy import create_engine
from models.datamodel import Stocks
from Push_data_to_db import post_in_db
from getdata import get_stock_data
from stratergy import moving_average_strategy, backtesting, livedata
import yfinance as yf

# ---------- SQLite Engine ----------
engine = create_engine("sqlite:///stock_signals.db", echo=False)
SessionLocal = sessionmaker(bind=engine, expire_on_commit=False)

# ---------- FastAPI app ----------
app = FastAPI(title="My FastAPI App")

# ---------- Dependency ----------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ---------- Example Pydantic model ----------
class Item(BaseModel):
    name: str
    price: float
    is_offer: bool = False

# ---------- Endpoints ----------
@app.get("/")
def read_root():
    return {"message": "Hello FastAPI with SQLite!"}

@app.post("/items/")
def create_item(item: Item):
    return {"item": item}

@app.get("/stocks/{stock_name}")
def get_stocks(stock_name: str, db: Session = Depends(get_db)):
    stocks = db.query(Stocks).filter(Stocks.stock_name == stock_name).all()
    if not stocks:
        raise HTTPException(status_code=404, detail="No stocks found")
    
    stock_data = [
        {
            "id": stock.id,
            "stock_name": stock.stock_name,
            "date": stock.date.isoformat(),
            "open": stock.open,
            "high": stock.high,
            "low": stock.low,
            "close": stock.close,
            "volume": stock.volume
        }
        for stock in stocks
    ]
    return JSONResponse(content=stock_data)

@app.get("/history/{symbol}")
def get_history(symbol: str, period: str = "2y", interval: str = "1d"):
    """
    Lightweight JSON for charts: [{ date: 'YYYY-MM-DD', close: number }]
    """
    try:
        historical, _ = get_stock_data(symbol, period=period, interval=interval)
    except Exception as e:
        # Return a JSON error rather than HTML
        return JSONResponse(content={"error": f"failed to fetch history: {str(e)}"}, status_code=500)

    if historical is None or historical.empty:
        return JSONResponse(content=[], status_code=200)

    df = historical.reset_index()  # Expect yfinance "Date" index
    payload = []
    for _, row in df.iterrows():
        dt = row.get("Date")
        # Convert to ISO date string safely
        try:
            iso_date = dt.date().isoformat()
        except Exception:
            iso_date = str(dt)
        # Safe close extraction (handle NaN)
        close_val = None
        try:
            v = float(row.get("Close"))
            if v == v:  # NaN check
                close_val = v
        except Exception:
            close_val = None
        payload.append({"date": iso_date, "close": close_val})

    return JSONResponse(content=payload, status_code=200)

# ---------- WebSocket ----------
class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            await connection.send_json(message)

manager = ConnectionManager()

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# ---------- Background Task for Live Data ----------
async def live_data_task():
    """Run live data listener in background."""
    while True:
        try:
            await livedata()
        except Exception as e:
            print(f"Live data error: {e}")
            await asyncio.sleep(5)  # retry after delay

# ---------- Start background task on startup ----------
@app.on_event("startup")
async def startup_event():
    asyncio.create_task(live_data_task())
    print("Live data task started in background.")

# ---------- Run with Uvicorn ----------
if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
