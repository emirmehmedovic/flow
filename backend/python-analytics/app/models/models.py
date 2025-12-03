"""
SQLAlchemy Models
Mirror of Prisma schema for Python analytics
"""

from sqlalchemy import Column, String, Float, Boolean, DateTime, Integer, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class Company(Base):
    __tablename__ = "companies"

    id = Column(String, primary_key=True)
    naziv = Column(String, nullable=False)
    pib = Column(String, unique=True)
    adresa = Column(String)
    telefon = Column(String)
    email = Column(String)
    aktivna = Column(Boolean, default=True)
    createdAt = Column(DateTime, server_default=func.now())
    updatedAt = Column(DateTime, onupdate=func.now())

    # Relationships
    stations = relationship("Station", back_populates="company")
    suppliers = relationship("Supplier", back_populates="company")
    customers = relationship("Customer", back_populates="company")


class Station(Base):
    __tablename__ = "stations"

    id = Column(String, primary_key=True)
    companyId = Column(String, ForeignKey("companies.id"))
    sifra = Column(String, unique=True)
    naziv = Column(String, nullable=False)
    adresa = Column(String)
    grad = Column(String)
    region = Column(String)
    aktivna = Column(Boolean, default=True)
    createdAt = Column(DateTime, server_default=func.now())
    updatedAt = Column(DateTime, onupdate=func.now())

    # Relationships
    company = relationship("Company", back_populates="stations")
    products = relationship("StationProduct", back_populates="station")
    sales = relationship("Sale", back_populates="station")
    inventorySnapshots = relationship("InventorySnapshot", back_populates="station")


class Product(Base):
    __tablename__ = "products"

    id = Column(String, primary_key=True)
    sifra = Column(String, unique=True)
    naziv = Column(String, nullable=False)
    kategorija = Column(String)  # fuel, shop, service
    jedinicaMjere = Column(String)
    pdvStopa = Column(Float, default=17.0)
    aktivanProizvod = Column(Boolean, default=True)
    createdAt = Column(DateTime, server_default=func.now())
    updatedAt = Column(DateTime, onupdate=func.now())

    # Relationships
    stationProducts = relationship("StationProduct", back_populates="product")
    saleItems = relationship("SaleItem", back_populates="product")
    inventoryItems = relationship("InventoryItem", back_populates="product")


class StationProduct(Base):
    __tablename__ = "station_products"

    id = Column(String, primary_key=True)
    stationId = Column(String, ForeignKey("stations.id"))
    productId = Column(String, ForeignKey("products.id"))
    nabavnaCijena = Column(Float)
    prodajnaCijena = Column(Float)
    minimalneZalihe = Column(Float)
    maksimalneZalihe = Column(Float)
    aktivanNaPumpi = Column(Boolean, default=True)
    createdAt = Column(DateTime, server_default=func.now())
    updatedAt = Column(DateTime, onupdate=func.now())

    # Relationships
    station = relationship("Station", back_populates="products")
    product = relationship("Product", back_populates="stationProducts")


class Sale(Base):
    __tablename__ = "sales"

    id = Column(String, primary_key=True)
    stationId = Column(String, ForeignKey("stations.id"))
    datumVrijeme = Column(DateTime, nullable=False)
    ukupnoIznos = Column(Float)
    ukupnoCOGS = Column(Float)
    nacinPlacanja = Column(String)  # cash, card, bon, mix
    posTransakcijaId = Column(String, unique=True)
    createdAt = Column(DateTime, server_default=func.now())
    updatedAt = Column(DateTime, onupdate=func.now())

    # Relationships
    station = relationship("Station", back_populates="sales")
    items = relationship("SaleItem", back_populates="sale")


class SaleItem(Base):
    __tablename__ = "sale_items"

    id = Column(String, primary_key=True)
    saleId = Column(String, ForeignKey("sales.id", ondelete="CASCADE"))
    productId = Column(String, ForeignKey("products.id"))
    kolicina = Column(Float)
    cijena = Column(Float)
    nabavnaCijena = Column(Float)
    popust = Column(Float, default=0.0)
    ukupnoIznos = Column(Float)
    ukupnoCOGS = Column(Float)
    createdAt = Column(DateTime, server_default=func.now())

    # Relationships
    sale = relationship("Sale", back_populates="items")
    product = relationship("Product", back_populates="saleItems")


class InventorySnapshot(Base):
    __tablename__ = "inventory_snapshots"

    id = Column(String, primary_key=True)
    stationId = Column(String, ForeignKey("stations.id"))
    datum = Column(DateTime, nullable=False)
    komentar = Column(Text)
    createdAt = Column(DateTime, server_default=func.now())
    updatedAt = Column(DateTime, onupdate=func.now())

    # Relationships
    station = relationship("Station", back_populates="inventorySnapshots")
    items = relationship("InventoryItem", back_populates="snapshot")


class InventoryItem(Base):
    __tablename__ = "inventory_items"

    id = Column(String, primary_key=True)
    snapshotId = Column(String, ForeignKey("inventory_snapshots.id", ondelete="CASCADE"))
    productId = Column(String, ForeignKey("products.id"))
    kolicina = Column(Float)
    nabavnaCijena = Column(Float)
    vrijednost = Column(Float)
    createdAt = Column(DateTime, server_default=func.now())

    # Relationships
    snapshot = relationship("InventorySnapshot", back_populates="items")
    product = relationship("Product", back_populates="inventoryItems")


class Supplier(Base):
    __tablename__ = "suppliers"

    id = Column(String, primary_key=True)
    companyId = Column(String, ForeignKey("companies.id"))
    naziv = Column(String, nullable=False)
    pib = Column(String)
    adresa = Column(String)
    telefon = Column(String)
    email = Column(String)
    aktivanDobavljac = Column(Boolean, default=True)
    createdAt = Column(DateTime, server_default=func.now())
    updatedAt = Column(DateTime, onupdate=func.now())

    # Relationships
    company = relationship("Company", back_populates="suppliers")
    invoices = relationship("Invoice", back_populates="supplier")


class Customer(Base):
    __tablename__ = "customers"

    id = Column(String, primary_key=True)
    companyId = Column(String, ForeignKey("companies.id"))
    naziv = Column(String, nullable=False)
    pib = Column(String)
    adresa = Column(String)
    telefon = Column(String)
    email = Column(String)
    aktivanKupac = Column(Boolean, default=True)
    createdAt = Column(DateTime, server_default=func.now())
    updatedAt = Column(DateTime, onupdate=func.now())

    # Relationships
    company = relationship("Company", back_populates="customers")
    invoices = relationship("Invoice", back_populates="customer")


class Invoice(Base):
    __tablename__ = "invoices"

    id = Column(String, primary_key=True)
    companyId = Column(String)
    brojFakture = Column(String)
    datumFakture = Column(DateTime)
    rokPlacanja = Column(DateTime)
    iznos = Column(Float)
    tip = Column(String)  # AP or AR
    supplierId = Column(String, ForeignKey("suppliers.id"))
    customerId = Column(String, ForeignKey("customers.id"))
    placeno = Column(Boolean, default=False)
    datumPlacanja = Column(DateTime)
    napomena = Column(Text)
    createdAt = Column(DateTime, server_default=func.now())
    updatedAt = Column(DateTime, onupdate=func.now())

    # Relationships
    supplier = relationship("Supplier", back_populates="invoices")
    customer = relationship("Customer", back_populates="invoices")
