from sqlalchemy import text
import pandas as pd
import os
from configs.dbconfig import engine

def post_in_db(df, stock, send_signal_func=None):
    """
    Store a DataFrame in SQLite and optionally send live signal.
    send_signal_func: pass a callable to send signals (optional)
    """
    df = df.reset_index().rename(columns={"index": "date"})
    df["stock_name"] = stock

    df = df[[  # reorder columns to match table
        "stock_name", "Date", "Open", "High", "Low", "Close", "Volume",
        "shrt50", "long200", "Signal", "Position", "Portfolio", "PnL", "Return_percent"
    ]]

    df.columns = [c.lower() for c in df.columns]
    df.to_sql("stock_signals", engine, if_exists="append", index=False)

    # Optionally send signals if provided
    if send_signal_func:
        json_data = df.to_json(orient="records")
        send_signal_func(json_data)


def get_from_db_n(stock, n=200):
    query = text("""
        SELECT *
        FROM stock_signals
        WHERE stock_name = :symbol
        ORDER BY date DESC
        LIMIT :limit
    """)
    df = pd.read_sql(query, engine, params={"symbol": stock, "limit": n})

    df = df[[
        "stock_name", "date", "open", "high", "low", "close", "volume",
        "shrt50", "long200", "signal", "position", "portfolio"
    ]]
    df.columns = [c.capitalize() for c in df.columns]
    return df.iloc[::-1]
