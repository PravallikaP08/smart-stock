# create_tables.py
from configs.dbconfig import engine, Base
from models.datamodel import Stocks

Base.metadata.create_all(engine)
print("Tables created successfully.")
