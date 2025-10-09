# stratergy.py
import pandas as pd
import yfinance as yf
from Push_data_to_db import post_in_db, get_from_db_n
from sockets import send_signal

# -------- Moving Average Strategy --------
def moving_average_strategy(data):
    df = pd.DataFrame(data)
    short_window, long_window = 50, 200
    df['shrt50'] = df['Close'].rolling(short_window).mean()
    df['long200'] = df['Close'].rolling(long_window).mean()
    df['Signal'] = 0
    df.loc[df.index[short_window:], 'Signal'] = (
        df.loc[df.index[short_window:], 'shrt50'] > df.loc[df.index[short_window:], 'long200']
    ).astype(int)
    df['Position'] = df['Signal'].diff()
    return df

# -------- Backtesting --------
def backtesting(df, initial_cash=1000000):
    cash, position = initial_cash, 0
    df['Portfolio'] = 0.0

    for idx, row in df.iterrows():
        if row['Position'] == 1:  # Buy
            shares = int(cash / row['Close'])
            if shares > 0:
                cash -= shares * row['Close']
                position += shares
        elif row['Position'] == -1 and position > 0:  # Sell
            cash += position * row['Close']
            position = 0
        df.at[idx, 'Portfolio'] = cash + position * row['Close']

    df['PnL'] = df['Portfolio'] - initial_cash
    df['Return_percent'] = (df['PnL'] / initial_cash) * 100
    return df

# -------- Live Data Helpers --------
def live_to_historic_df(live_msg):
    ts = pd.to_datetime(int(live_msg["time"])/1000, unit="s", utc=True).tz_convert("Asia/Kolkata")
    price = float(live_msg.get("price", 0))
    open_price = float(live_msg.get("open_price", price))
    high = float(live_msg.get("day_high", price))
    low = float(live_msg.get("day_low", price))
    volume = float(live_msg.get("day_volume") or live_msg.get("last_size") or 0)
    stock = live_msg["id"]

    row = {
        "Stock_name": stock,
        "Date": ts,
        "Open": open_price,
        "High": high,
        "Low": low,
        "Close": price,
        "Volume": volume,
        "Dividends": 0.0,
        "Stock Splits": 0.0
    }
    df = pd.DataFrame([row], index=[ts])
    df.index.name = "Datetime"
    return df

def update_df(df, new_candle):
    new_candle = new_candle.reindex(columns=df.columns, fill_value=0)
    df = pd.concat([df, new_candle], ignore_index=True)
    return df.iloc[-200:].reset_index(drop=True)

def message_handler(message):
    df_new = live_to_historic_df(message)
    df_old = get_from_db_n("BTC-USD")
    df = update_df(df_old, df_new)
    mdf = moving_average_strategy(df)
    bdf = backtesting(mdf)
    pdf = bdf.tail(1)
    post_in_db(pdf, "BTC-USD")
    send_signal(pdf.to_dict(orient='records'))

# -------- Live Data Listener --------
async def livedata():
    async with yf.AsyncWebSocket() as ws:
        await ws.subscribe(["BTC-USD"])
        await ws.listen(message_handler)
