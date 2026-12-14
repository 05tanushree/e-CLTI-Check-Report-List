from app.database import Base
from sqlalchemy import Column, Integer, String, Float, Text, Enum, Date, DateTime, ForeignKey, Boolean
from datetime import datetime
from sqlalchemy.orm import relationship

class User(Base):

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    employee_id = Column(String(20), unique=True, nullable=False)

    user_type = Column(Enum("AD", "NON_AD"))

    username = Column(String(100), nullable=False)

    mobile = Column(String(15))

    email = Column(String(100), unique=True)

    role = Column(String(50))

    department = Column(String(100))

    company = Column(String(100))

    password = Column(String(255), nullable=False)

class Equipment(Base):

    __tablename__ = "equipment"

    id = Column(Integer, primary_key=True, index=True)

    plant = Column(String(100), nullable=False)

    plant_code = Column(String(20), nullable=False)

    department = Column(String(100), nullable=False)

    equipment = Column(String(100), nullable=False)

    sub_equipment = Column(String(100))

    sap_department = Column(String(100))

    sap_equipment = Column(String(100))

    planner_group = Column(String(50), nullable=True)
    

class Plant(Base):

    __tablename__ = "plants"

    id = Column(Integer, primary_key=True, index=True)

    plant_name = Column(String(100), unique=True, nullable=False)

    plant_code = Column(String(20), unique=True, nullable=False)

    status = Column(
        Enum("Active", "Inactive"),
        default="Active",
        nullable=False
    )

class Department(Base):

    __tablename__ = "departments"

    id = Column(Integer, primary_key=True, index=True)

    department_name = Column(String(100), unique=True, nullable=False)


class EquipmentLookup(Base):

    __tablename__ = "equipment_lookup"

    id = Column(Integer, primary_key=True, index=True)

    equipment_name = Column(String(150), unique=True, nullable=False)


class Checkpoint(Base):

    __tablename__ = "checkpoint"

    id = Column(Integer, primary_key=True, index=True)

    plant = Column(String(100), nullable=False)

    department = Column(String(100), nullable=False)

    equipment = Column(String(100), nullable=False)

    sub_equipment = Column(String(100), nullable=False)

    sap_notification = Column(String(255), nullable=False)

    observation = Column(Text, nullable=False)

    inspection_method = Column(String(100), nullable=False)

    sap_equipment = Column(String(100), nullable=False)

    ideal_condition = Column(String(20), nullable=False)

    min_value = Column(Float)

    max_value = Column(Float)

    uom = Column(String(20))

class CheckpointEntry(Base):

    __tablename__ = "checkpoint_entry"

    id = Column(Integer, primary_key=True, index=True)

    inspection_date = Column(Date)

    shift = Column(String(20))

    plant = Column(String(100))

    department = Column(String(100))

    equipment = Column(String(150))

    sub_equipment = Column(String(150))

    checkpoint_id = Column(Integer)

    observation = Column(String(255))

    ideal_condition = Column(String(50))

    min_value = Column(Float, nullable=True)

    max_value = Column(Float, nullable=True)

    uom = Column(String(30), nullable=True)

    parameter_value = Column(String(100))

    result = Column(String(20))

    remark = Column(Text)

    image_path = Column(String(255), nullable=True)

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

class CheckpointHeader(Base):

    __tablename__ = "checkpoint_header"

    id = Column(Integer, primary_key=True, index=True)

    inspection_no = Column(String(30), unique=True)

    inspection_date = Column(Date)

    shift = Column(String(20))

    plant = Column(String(100))

    department = Column(String(100))

    equipment = Column(String(150))

    sub_equipment = Column(String(150))

    checked_by = Column(String(100))

    status = Column(String(30), default="Completed")

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    details = relationship(
        "CheckpointDetail",
        back_populates="header",
        cascade="all, delete"
    )

class CheckpointDetail(Base):

    __tablename__ = "checkpoint_detail"

    id = Column(Integer, primary_key=True, index=True)

    header_id = Column(
        Integer,
        ForeignKey("checkpoint_header.id")
    )

    checkpoint_id = Column(Integer)

    observation = Column(String(255))

    inspection_method = Column(String(100))

    ideal_condition = Column(String(50))

    min_value = Column(Float, nullable=True)

    max_value = Column(Float, nullable=True)

    uom = Column(String(20), nullable=True)

    parameter_value = Column(String(100))

    result = Column(String(20))

    remark = Column(Text)

    image_path = Column(String(255))

    assigned_to = Column(Integer, ForeignKey("users.id"), nullable=True)

    assigned_date = Column(DateTime, nullable=True)

    assigned_by = Column(String(100), nullable=True)

    closed = Column(Boolean, default=False, nullable=True)

    closed_date = Column(DateTime, nullable=True)

    closed_by = Column(String(100), nullable=True)

    post_to_sap = Column(Boolean, default=False, nullable=True)

    sap_notification_number = Column(String(50), nullable=True)

    sap_status = Column(String(30), nullable=True)

    sap_posted_date = Column(DateTime, nullable=True)

    sap_posted_by = Column(String(100), nullable=True)

    sap_response = Column(Text, nullable=True)

    posted_to_sap = Column(Boolean, default=False)

    assigned_to_user = relationship(
        "User",
        foreign_keys=[assigned_to],
        primaryjoin="CheckpointDetail.assigned_to == User.id"
    )

    header = relationship(
        "CheckpointHeader",
        back_populates="details"
    )