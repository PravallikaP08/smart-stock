from configs.dbconfig import SessionLocal
from models.datamodel import Stocks
from datetime import date

# Create a new DB session
db = SessionLocal()

# Create a new stock record
new_stock = Stocks(
    stock_name="okok",
    date=date.today(),
    open=100.0,
    high=110.0,
    low=95.0,
    close=105.0,
    volume=1000,
    sma_short=102.0,
    sma_long=108.0,
    signal=1,           # Buy
    position=10,
    portfolio=1050.0,
    pnl=50.0,
    return_percent=4.76
)

# Add the record to the session
db.add(new_stock)

# Commit the session to save changes to DB
db.commit()

# Close the session
db.close()

print("Stock inserted successfully!")
